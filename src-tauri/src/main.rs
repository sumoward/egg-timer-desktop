#![cfg_attr(not(debug_assertions), windows_subsystem = "windows")]

use std::{
    sync::mpsc::{self, Receiver, RecvTimeoutError, Sender},
    thread,
    time::{Duration, SystemTime, UNIX_EPOCH},
};
use tauri::{AppHandle, Emitter, Manager, State, UserAttentionType};
use tauri_plugin_notification::NotificationExt;

#[derive(Clone, Copy)]
struct Alarm {
    deadline: u64,
    ice: bool,
}

#[tauri::command]
fn set_alarm(
    sender: State<'_, Sender<Option<Alarm>>>,
    deadline: Option<u64>,
    ice: bool,
) -> Result<(), String> {
    sender
        .send(deadline.map(|deadline| Alarm { deadline, ice }))
        .map_err(|error| error.to_string())
}

fn reveal(app: &AppHandle) {
    if let Some(window) = app.get_webview_window("main") {
        let _ = window.show();
        let _ = window.unminimize();
        let _ = window.set_focus();
    }
}

fn watch_alarm(app: AppHandle, receiver: Receiver<Option<Alarm>>) {
    while let Ok(mut next) = receiver.recv() {
        while let Some(alarm) = next {
            let now = SystemTime::now()
                .duration_since(UNIX_EPOCH)
                .unwrap_or_default()
                .as_millis() as u64;
            let wait = Duration::from_millis(alarm.deadline.saturating_sub(now));
            match receiver.recv_timeout(wait.min(Duration::from_millis(250))) {
                Ok(update) => next = update,
                Err(RecvTimeoutError::Disconnected) => return,
                Err(RecvTimeoutError::Timeout) if wait.is_zero() => {
                    let _ = app.emit_to("main", "alarm-due", ());
                    if let Some(window) = app.get_webview_window("main") {
                        let _ = window.set_always_on_top(true);
                        let _ =
                            window.request_user_attention(Some(UserAttentionType::Informational));
                    }
                    reveal(&app);
                    let (title, body) = if alarm.ice {
                        ("Ice bath complete", "Take your eggs out of the ice water.")
                    } else {
                        ("Your eggs are ready!", "Transfer them to ice water.")
                    };
                    let _ = app.notification().builder().title(title).body(body).show();
                    break;
                }
                Err(RecvTimeoutError::Timeout) => {}
            }
        }
        if next.is_none() {
            if let Some(window) = app.get_webview_window("main") {
                let _ = window.set_always_on_top(false);
                let _ = window.request_user_attention(None);
            }
        }
    }
}

fn main() {
    tauri::Builder::default()
        .plugin(tauri_plugin_single_instance::init(|app, _, _| reveal(app)))
        .plugin(tauri_plugin_notification::init())
        .invoke_handler(tauri::generate_handler![set_alarm])
        .setup(|app| {
            let (sender, receiver) = mpsc::channel::<Option<Alarm>>();
            app.manage(sender);
            let handle = app.handle().clone();
            thread::Builder::new()
                .name("alarm-clock".into())
                .spawn(move || watch_alarm(handle, receiver))?;
            Ok(())
        })
        .run(tauri::generate_context!())
        .expect("could not run egg, exactly");
}
