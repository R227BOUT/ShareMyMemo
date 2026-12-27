//! Updates: the app asks for the latest release's update manifest (`latest.json`, which the release workflow
//! writes and signs with the project's updater key, see scripts/update_manifest.py) shortly after it starts
//! and then once a day, and asks before installing. The signature is checked against the public key in
//! tauri.conf.json, so only a release built with that key can be installed. The install replaces the app and
//! starts it again; the memory folder, the environments under Application Support and the launcher AI apps
//! run aren't touched, and the next start installs the new core as after any update (core.rs).

use std::time::Duration;

use tauri::AppHandle;
use tauri_plugin_updater::{Update, UpdaterExt};

/// The first check, once the window and the server are up.
pub const FIRST_CHECK: Duration = Duration::from_secs(60);
pub const EVERY: Duration = Duration::from_secs(24 * 3600);

/// How long a check may take, a connection may take to open, and a download may sit without data or take in
/// all: a network that accepts the request and then goes quiet must not hold the checks or the install forever.
const CHECK_TIMEOUT: Duration = Duration::from_secs(30);
const CONNECT_TIMEOUT: Duration = Duration::from_secs(15);
const STALL_TIMEOUT: Duration = Duration::from_secs(60);
const DOWNLOAD_TIMEOUT: Duration = Duration::from_secs(30 * 60);

/// The release page, for when an update can't be installed from the app.
// ShareMyMemo (2026): was upstream's release page — a user whose update failed was sent to download a different
// product. The fork's own releases, like the updater endpoint in tauri.conf.json.
pub const RELEASES: &str = "https://github.com/R227BOUT/ShareMyMemo/releases/latest";

pub enum Check {
    Current,
    Available(Box<Update>),
    Failed(String),
}

pub fn check(app: &AppHandle) -> Check {
    let found = tauri::async_runtime::block_on(async {
        // On Windows the installer takes over and the app exits from inside the updater: stop the server first.
        app.updater_builder()
            .on_before_exit(crate::core::stop_child)
            .timeout(CHECK_TIMEOUT)
            .configure_client(|client| client.connect_timeout(CONNECT_TIMEOUT).read_timeout(STALL_TIMEOUT))
            .build()?
            .check()
            .await
    });
    match found {
        Ok(Some(mut update)) => {
            // The update doesn't keep the check's timeout (tauri-plugin-updater 2.14): give the download its own.
            update.timeout = Some(DOWNLOAD_TIMEOUT);
            Check::Available(Box::new(update))
        }
        Ok(None) => Check::Current,
        Err(e) => Check::Failed(e.to_string()),
    }
}

/// Download, check the signature, install and start the new version. Returns only if that failed.
pub fn install(app: &AppHandle, update: &Update) -> String {
    let installed = tauri::async_runtime::block_on(update.download_and_install(|_, _| {}, || {}));
    match installed {
        Ok(()) => {
            crate::core::stop_child();
            app.restart()
        }
        Err(e) => install_error(&e.to_string()),
    }
}

/// ShareMyMemo (2026): the updater's error as a sentence a person can act on. The raw text ("error sending
/// request", "permission denied (os error 5)") says what broke to a developer, not what to do about it.
pub fn install_error(raw: &str) -> String {
    let low = raw.to_lowercase();
    if low.contains("too many redirects") || low.contains("redirect") {
        return "下载链接跳转异常（可能是网络或镜像问题）。请检查网络后重试，或到 Release 页面手动下载安装包。".into();
    }
    if low.contains("timed out") || low.contains("timeout") || low.contains("error sending request")
        || low.contains("connection") || low.contains("dns") || low.contains("resolve")
    {
        return "下载更新时网络中断。请检查网络连接后重试，或到 Release 页面手动下载安装包。".into();
    }
    if low.contains("permission") || low.contains("access is denied") || low.contains("os error 5") {
        return "没有写入权限，无法替换程序文件。请关闭正在占用程序的应用，或以管理员身份重试，也可到 Release 页面手动下载安装包。".into();
    }
    if low.contains("no space") || low.contains("disk full") || low.contains("os error 28") {
        return "磁盘空间不足，更新包放不下。清理磁盘后重试，或到 Release 页面手动下载安装包。".into();
    }
    if low.contains("signature") || low.contains("verify") {
        return "更新包的签名校验没有通过，可能下载时被改动。请到 Release 页面手动下载安装包。".into();
    }
    format!("更新没能完成：{raw}\n\n请重试一次；仍失败的话，到 Release 页面手动下载安装包。")
}

/// What's new, for the dialog: the release notes as plain lines (the changelog's Markdown without its
/// emphasis and links), cut at `max` characters.
// ShareMyMemo (2026): headings, tables and rules are skipped. Release notes written in Markdown for the web page
// used to come out as "## 这次改了什么", "| 系统 | 文件 |" and "---" in the dialog; a reader sees a wall of pipes.
pub fn summary(notes: &str, max: usize) -> String {
    let mut text = String::new();
    for raw in notes.lines().map(str::trim) {
        if raw.is_empty() || raw.starts_with('#') || raw.starts_with('|') || raw.starts_with("```") {
            continue;
        }
        if raw.chars().all(|c| c == '-' || c == '*' || c == '=' || c == ' ' || c == '_') {
            continue;  // a rule (---, ===)
        }
        let line = raw.trim_start_matches(['-', '*', ' ']).replace("**", "").replace('`', "");
        let line = unlink(&line);
        if line.trim().is_empty() {
            continue;
        }
        if !text.is_empty() {
            text.push('\n');
        }
        text.push_str("• ");
        text.push_str(line.trim());
    }
    if text.chars().count() <= max {
        return text;
    }
    let cut: String = text.chars().take(max.saturating_sub(1)).collect();
    format!("{}…", cut.trim_end())
}

/// `[text](url)` → `text`.
fn unlink(line: &str) -> String {
    let mut out = String::new();
    let mut rest = line;
    while let Some(open) = rest.find('[') {
        let Some(close) = rest[open..].find("](").map(|i| open + i) else { break };
        let Some(end) = rest[close..].find(')').map(|i| close + i) else { break };
        out.push_str(&rest[..open]);
        out.push_str(&rest[open + 1..close]);
        rest = &rest[end + 1..];
    }
    out.push_str(rest);
    out
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn release_notes_read_as_plain_lines() {
        let notes = "- **The app on Windows (preview).** See [the README](https://github.com/x#y), `setup.exe`.\n\n- Fixes.\n";
        assert_eq!(summary(notes, 500), "• The app on Windows (preview). See the README, setup.exe.\n• Fixes.");
        assert_eq!(summary(notes, 12), "• The app o…");
        assert_eq!(summary("", 100), "");
        assert_eq!(unlink("[a](b) and [c] (d) [e](f"), "a and [c] (d) [e](f");
    }

    #[test]
    fn an_install_failure_says_what_to_do() {
        // ShareMyMemo (2026): the raw updater error went to the dialog; these are the ones a user can act on.
        assert!(install_error("error sending request for url (https://...)").contains("网络"));
        assert!(install_error("operation timed out").contains("网络"));
        assert!(install_error("Permission denied (os error 5)").contains("权限"));
        assert!(install_error("No space left on device (os error 28)").contains("磁盘"));
        assert!(install_error("signature verification failed").contains("签名"));
        // anything else keeps the raw text and still tells where to go
        let other = install_error("something odd");
        assert!(other.contains("something odd") && other.contains("Release"));
    }

    #[test]
    fn the_release_page_is_this_project_s_not_upstream_s() {
        assert!(RELEASES.contains("R227BOUT/ShareMyMemo"));
        assert!(!RELEASES.contains("MyMemoAI"));
    }

    #[test]
    fn markdown_written_for_the_web_page_reads_as_notes() {
        // ShareMyMemo (2026): the dialog gets the release body as it was written for GitHub, tables included.
        let notes = "ShareMyMemo 1.0.3（基于上游 OpenMyMemo v0.5.1）\n\n\
                     **这次改了什么**\n\n\
                     1. 更新提示改成中文。\n\
                     2. 检查更新时显示进度。\n\n\
                     | 系统 | 文件 |\n\
                     | --- | --- |\n\
                     | Windows | setup.exe |\n\n\
                     ---\n\n\
                     [完整改动](https://github.com/R227BOUT/ShareMyMemo/blob/main/CHANGELOG.md)";
        let text = summary(notes, 500);
        assert!(!text.contains('|'), "table rows are not notes: {text}");
        assert!(!text.contains('#'), "headings are not notes: {text}");
        assert!(!text.contains("---"), "rules are not notes: {text}");
        assert!(text.contains("• 1. 更新提示改成中文。"), "{text}");
        assert!(text.contains("• 完整改动"), "{text}");
    }
}
