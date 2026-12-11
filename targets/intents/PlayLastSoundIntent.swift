import AppIntents
import ExtensionFoundation
import Foundation

/// Opens Namflix on the last sound; the app starts playing it.
/// Shows up in the Shortcuts app, so people can name their own Siri phrase
/// in any language (for example "نام عميق").
@available(iOS 18.0, *)
struct PlayLastSoundIntent: AppIntent {
  static let title: LocalizedStringResource = "Play my last sleep sound"
  static let description = IntentDescription("Opens Namflix and plays the sound you used last.")

  func perform() async throws -> some IntentResult & OpensIntent {
    .result(opensIntent: OpenURLIntent(URL(string: "namflix://resume")!))
  }
}

@available(iOS 18.0, *)
struct NamflixShortcuts: AppShortcutsProvider {
  static var appShortcuts: [AppShortcut] {
    AppShortcut(
      intent: PlayLastSoundIntent(),
      phrases: [
        "Play \(.applicationName)",
        "Sleep with \(.applicationName)",
        "Start \(.applicationName)",
      ],
      shortTitle: "Play last sound",
      systemImageName: "moon.zzz.fill"
    )
    AppShortcut(
      intent: StartSleepRoutineIntent(),
      phrases: [
        "Start sleep routine in \(.applicationName)",
        "Sleep mode in \(.applicationName)",
      ],
      shortTitle: "Start sleep routine",
      systemImageName: "bed.double.fill"
    )
  }
}

@main
struct NamflixIntentsExtension: AppIntentsExtension {}
