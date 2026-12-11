import AppIntents
import Foundation

/// "ابدأ روتين النوم" / "Start sleep routine".
/// Opens Namflix on the dim Night Screen in sleep mode. Put it at the end of
/// the "Namflix Sleep" shortcut (after "Set Focus") so one tap silences the
/// phone and lands on the calm screen. iOS does not let an app turn on Focus
/// itself, so this intent does not try to — the shortcut's own action does.
@available(iOS 18.0, *)
struct StartSleepRoutineIntent: AppIntent {
  static let title: LocalizedStringResource = "Start sleep routine"
  static let description = IntentDescription("Opens Namflix on the dim sleep screen.")

  func perform() async throws -> some IntentResult & OpensIntent {
    .result(opensIntent: OpenURLIntent(URL(string: "namflix://sleep-mode?status=intent")!))
  }
}
