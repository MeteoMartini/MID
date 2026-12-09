import SwiftUI
import WidgetKit

struct MIDWidgetEntryView: View {
    @Environment(\.widgetFamily) private var family
    let entry: MIDWidgetEntry

    private func sunshineMinutes(_ seconds: Double?) -> String {
        guard let seconds, seconds.isFinite else { return "–" }
        return "\(max(0, Int((seconds / 60).rounded()))) min"
    }

    private func sunshineHours(_ seconds: Double?) -> String {
        guard let seconds, seconds.isFinite else { return "–" }
        let value = max(0, seconds) / 3600
        return value.rounded() == value ? "\(Int(value)) h" : String(format: "%.1f h", value).replacingOccurrences(of: ".", with: ",")
    }

    private var temperatureSize: CGFloat {
        switch family {
        case .systemLarge: return 88
        case .systemMedium: return 64
        default: return 52
        }
    }

    var body: some View {
        Group {
            if let snapshot = entry.snapshot {
                content(snapshot)
            } else {
                VStack(alignment: .leading, spacing: 4) {
                    Text("MID").font(.headline)
                    Text(entry.errorMessage ?? "Wetterdaten werden geladen …").font(.caption2)
                }
            }
        }
        .containerBackground(.fill.tertiary, for: .widget)
    }

    @ViewBuilder
    private func content(_ snapshot: MIDWidgetSnapshot) -> some View {
        switch family {
        case .accessoryInline:
            Text("\(snapshot.location.name) \(Int(snapshot.current.temperature.rounded()))° · \(snapshot.current.condition)")
        case .accessoryCircular:
            VStack(spacing: 1) {
                Image(systemName: snapshot.current.symbolName)
                Text("\(Int(snapshot.current.temperature.rounded()))°").font(.headline)
            }
#if os(watchOS)
        case .accessoryCorner:
            Image(systemName: snapshot.current.symbolName)
                .widgetLabel("\(Int(snapshot.current.temperature.rounded()))°")
#endif
        case .accessoryRectangular:
            HStack {
                Image(systemName: snapshot.current.symbolName).font(.title2)
                VStack(alignment: .leading) {
                    Text(snapshot.location.name).font(.caption).bold()
                    Text("\(Int(snapshot.current.temperature.rounded()))° · Regen \(snapshot.hourly.first.map { String(Int($0.precipitationProbability.rounded())) } ?? "–") %")
                    Text("Böen \(Int(snapshot.current.windGust.rounded())) \(snapshot.units.wind) · ☀ \(sunshineMinutes(snapshot.hourly.first?.sunshineDurationSeconds))").font(.caption2)
                }
            }
        default:
            VStack(alignment: .leading, spacing: 5) {
                HStack {
                    Image(systemName: snapshot.current.symbolName)
                    Text(snapshot.location.name).font(.headline).lineLimit(1).minimumScaleFactor(0.75)
                }
                Text("\(Int(snapshot.current.temperature.rounded()))°").font(.system(size: temperatureSize, weight: .bold, design: .rounded))
                    .monospacedDigit().lineLimit(1).minimumScaleFactor(0.55)
                Text(snapshot.current.condition).font(.subheadline).lineLimit(1).minimumScaleFactor(0.8)
                Spacer(minLength: 0)
                if let day = snapshot.daily.first {
                    HStack(spacing: 8) {
                        Text("Tief \(Int(day.temperatureMin.rounded()))°")
                        Text("Hoch \(Int(day.temperatureMax.rounded()))°")
                    }.font(.subheadline.weight(.semibold)).monospacedDigit().lineLimit(1).minimumScaleFactor(0.7)
                    Text("Regen \(day.probabilityAvailable == false ? "–" : String(Int(day.precipitationProbabilityMax.rounded())) + " %") · ☀ \(sunshineHours(day.sunshineDurationSeconds))")
                        .font(.caption2).lineLimit(1).minimumScaleFactor(0.75)
                }
            }.frame(maxWidth: .infinity, maxHeight: .infinity, alignment: .topLeading)
        }
    }
}

struct MIDWeatherWidget: Widget {
    let kind = "MIDWeatherWidget"

    private var supportedFamilies: [WidgetFamily] {
#if os(watchOS)
        [.accessoryInline, .accessoryCircular, .accessoryRectangular, .accessoryCorner]
#else
        [.systemSmall, .systemMedium, .systemLarge, .accessoryInline, .accessoryCircular, .accessoryRectangular]
#endif
    }

    var body: some WidgetConfiguration {
        AppIntentConfiguration(kind: kind, intent: MIDWidgetConfiguration.self, provider: MIDWidgetProvider()) { entry in
            MIDWidgetEntryView(entry: entry)
        }
        .configurationDisplayName("MID Wetter")
        .description("Lokales Wetter, Niederschlag und Wind aus MID.")
        .supportedFamilies(supportedFamilies)
    }
}

@main
struct MIDWidgetBundle: WidgetBundle {
    var body: some Widget {
        MIDWeatherWidget()
    }
}
