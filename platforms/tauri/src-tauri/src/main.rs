#![cfg_attr(not(debug_assertions), windows_subsystem = "windows")]

use serde::Serialize;
use std::time::Duration;

#[derive(Serialize)]
struct GrammarResponse {
    status: u16,
    body: String,
}

fn validate_text(text: &str) -> Result<(), String> {
    if text.encode_utf16().count() > 20_000 {
        return Err("Text exceeds 20,000 characters".into());
    }
    Ok(())
}

// A single fixed HTTPS destination; the webview cannot make arbitrary native requests.
#[tauri::command]
async fn check_grammar(text: String, language: String) -> Result<GrammarResponse, String> {
    validate_text(&text)?;
    let mut form = vec![("text", text.as_str()), ("language", language.as_str())];
    if language == "auto" {
        form.push(("preferredVariants", "en-US,de-DE,pt-PT,ca-ES"));
    }
    let client = reqwest::Client::builder()
        .timeout(Duration::from_secs(30))
        .build().map_err(|e| e.to_string())?;
    let response = client.post("https://api.languagetool.org/v2/check")
        .form(&form).send().await.map_err(|e| e.to_string())?;
    let status = response.status().as_u16();
    let body = response.text().await.map_err(|e| e.to_string())?;
    Ok(GrammarResponse { status, body })
}

fn main() {
    tauri::Builder::default()
        .plugin(tauri_plugin_opener::init())
        .plugin(tauri_plugin_clipboard_manager::init())
        .invoke_handler(tauri::generate_handler![check_grammar])
        .run(tauri::generate_context!())
        .expect("Unable to start Writewell");
}

#[cfg(test)]
mod tests {
    use super::validate_text;
    #[test]
    fn enforces_shared_twenty_thousand_character_limit() {
        assert!(validate_text(&"a".repeat(20_000)).is_ok());
        assert!(validate_text(&"a".repeat(20_001)).is_err());
        assert!(validate_text(&"😀".repeat(10_001)).is_err());
    }
}