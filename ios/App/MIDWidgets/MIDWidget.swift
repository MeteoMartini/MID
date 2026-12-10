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

    // Small and medium widgets have a short vertical budget. Keep all daily
    // values in both candidates; let the actual available height choose the fit.
    private func compactSystemContent(_ snapshot: MIDWidgetSnapshot, temperatureSize: CGFloat, spacing: CGFloat) -> some View {
        VStack(alignment: .leading, spacing: spacing) {
            HStack(spacing: 4) {
                Image(systemName: snapshot.current.symbolName)
                Text(snapshot.location.name).font(.caption.weight(.semibold)).lineLimit(1).minimumScaleFactor(0.7)
            }
            Text(snapshot.current.temperatureLabel)
                .font(.system(size: temperatureSize, weight: .bold, design: .rounded))
                .monospacedDigit().lineLimit(1).minimumScaleFactor(0.55)
            Text(snapshot.current.condition).font(.caption2).lineLimit(1).minimumScaleFactor(0.7)
            if let day = snapshot.daily.first {
                HStack(spacing: 4) {
                    Text("Tief \(day.temperatureMinLabel)")
                    Text("Hoch \(day.temperatureMaxLabel)")
                }.font(.caption2.weight(.semibold)).monospacedDigit().lineLimit(1).minimumScaleFactor(0.7)
                Text("Regen \(day.precipitationProbabilityLabel) · ☀ \(sunshineHours(day.sunshineDurationSeconds))")
                    .font(.caption2).lineLimit(1).minimumScaleFactor(0.7)
            }
        }.fixedSize(horizontal: false, vertical: true)
    }

    @ViewBuilder
    private func content(_ snapshot: MIDWidgetSnapshot) -> some View {
        switch family {
        case .accessoryInline:
            Text("\(snapshot.location.name) \(snapshot.current.temperatureLabel) · \(snapshot.current.condition)")
        case .accessoryCircular:
            VStack(spacing: 1) {
                Image(systemName: snapshot.current.symbolName)
                Text("\(snapshot.current.temperatureLabel)").font(.headline)
            }
#if os(watchOS)
        case .accessoryCorner:
            Image(systemName: snapshot.current.symbolName)
                .widgetLabel("\(snapshot.current.temperatureLabel)")
#endif
        case .accessoryRectangular:
            HStack {
                Image(systemName: snapshot.current.symbolName).font(.title2)
                VStack(alignment: .leading) {
                    Text(snapshot.location.name).font(.caption).bold()
                    Text("\(snapshot.current.temperatureLabel) · Regen \(snapshot.hourly.first?.precipitationProbabilityLabel ?? "–")")
                    Text("Böen \(Int(snapshot.current.windGust.rounded())) \(snapshot.units.wind) · ☀ \(sunshineMinutes(snapshot.hourly.first?.sunshineDurationSeconds))").font(.caption2)
                }
            }
        case .systemSmall, .systemMedium:
            ViewThatFits(in: .vertical) {
                compactSystemContent(snapshot, temperatureSize: family == .systemMedium ? 42 : 36, spacing: 3)
                compactSystemContent(snapshot, temperatureSize: 28, spacing: 1)
            }.frame(maxWidth: .infinity, maxHeight: .infinity, alignment: .topLeading)
        default:
            VStack(alignment: .leading, spacing: 5) {
                HStack {
                    Image(systemName: snapshot.current.symbolName)
                    Text(snapshot.location.name).font(.headline).lineLimit(1).minimumScaleFactor(0.75)
                }
                Text("\(snapshot.current.temperatureLabel)").font(.system(size: temperatureSize, weight: .bold, design: .rounded))
                    .monospacedDigit().lineLimit(1).minimumScaleFactor(0.55)
                Text(snapshot.current.condition).font(.subheadline).lineLimit(1).minimumScaleFactor(0.8)
                Spacer(minLength: 0)
                if let day = snapshot.daily.first {
                    HStack(spacing: 8) {
                        Text("Tief \(day.temperatureMinLabel)")
                        Text("Hoch \(day.temperatureMaxLabel)")
                    }.font(.subheadline.weight(.semibold)).monospacedDigit().lineLimit(1).minimumScaleFactor(0.7)
                    Text("Regen \(day.precipitationProbabilityLabel) · ☀ \(sunshineHours(day.sunshineDurationSeconds))")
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
