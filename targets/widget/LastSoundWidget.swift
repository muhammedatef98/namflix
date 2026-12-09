import SwiftUI
import WidgetKit

private let appGroup = "group.com.namflix.app"
private let resumeURL = URL(string: "namflix://resume")!

struct LastSoundEntry: TimelineEntry {
  let date: Date
  let kicker: String
  let title: String
  let cta: String
}

/// Reads what the app last saved (ExtensionStorage key "widget").
private func readEntry() -> LastSoundEntry {
  let saved = UserDefaults(suiteName: appGroup)?.dictionary(forKey: "widget") as? [String: String] ?? [:]
  return LastSoundEntry(
    date: Date(),
    kicker: saved["kicker"] ?? "الليلة",
    title: saved["title"] ?? "Namflix",
    cta: saved["cta"] ?? "المس للتشغيل"
  )
}

struct LastSoundProvider: TimelineProvider {
  func placeholder(in context: Context) -> LastSoundEntry { readEntry() }
  func getSnapshot(in context: Context, completion: @escaping (LastSoundEntry) -> Void) { completion(readEntry()) }
  func getTimeline(in context: Context, completion: @escaping (Timeline<LastSoundEntry>) -> Void) {
    // The app reloads the timeline whenever the last sound or language changes.
    completion(Timeline(entries: [readEntry()], policy: .never))
  }
}

struct LastSoundView: View {
  let entry: LastSoundEntry
  var body: some View {
    VStack(alignment: .leading, spacing: 6) {
      Text(entry.kicker).font(.caption.bold()).foregroundStyle(Color("$accent"))
      Text(entry.title).font(.headline).foregroundStyle(Color(red: 0.95, green: 0.79, blue: 0.65)).lineLimit(2)
      Spacer(minLength: 0)
      HStack(spacing: 6) {
        Image(systemName: "play.fill")
        Text(entry.cta).lineLimit(1)
      }
      .font(.footnote.bold())
      .foregroundStyle(Color.black)
      .padding(.horizontal, 10)
      .padding(.vertical, 6)
      .background(Capsule().fill(Color("$accent")))
    }
    .frame(maxWidth: .infinity, maxHeight: .infinity, alignment: .leading)
    .containerBackground(Color("$widgetBackground"), for: .widget)
    .widgetURL(resumeURL)
  }
}

struct LastSoundWidget: Widget {
  var body: some WidgetConfiguration {
    StaticConfiguration(kind: "LastSound", provider: LastSoundProvider()) { entry in
      LastSoundView(entry: entry)
    }
    .configurationDisplayName("Namflix")
    .description("Your last sleep sound, one tap away.")
    .supportedFamilies([.systemSmall, .systemMedium])
  }
}

@main
struct NamflixWidgetBundle: WidgetBundle {
  var body: some Widget { LastSoundWidget() }
}
