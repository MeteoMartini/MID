import Foundation

struct MIDWidgetSnapshot: Codable, Sendable {
    static let expectedSchema = "mid.native.widget.v1"

    // Old cached v1 snapshots did not distinguish a real 0% from missing.
    // Require an explicit true marker for zero; valid legacy positive PoP remains usable.
    static func probabilityLabel(_ precipitationProbability: Double, probabilityAvailable: Bool?) -> String {
        guard precipitationProbability.isFinite, (0...100).contains(precipitationProbability),
              probabilityAvailable != false,
              probabilityAvailable == true || precipitationProbability > 0 else { return "–" }
        return "\(Int(precipitationProbability.rounded())) %"
    }

    // Numeric v1 placeholders must not appear as measured temperatures.
    // Legacy unmarked zero is ambiguous; retain other finite legacy values.
    static func temperatureLabel(_ value: Double, temperatureAvailable: Bool?) -> String {
        guard value.isFinite, temperatureAvailable != false,
              temperatureAvailable == true || value != 0,
              let rounded = Int(exactly: value.rounded()) else { return "–" }
        return "\(rounded)°"
    }

    // Optional additive mask keeps cached v1 snapshots decodable.
    // Old producers also copied mean wind into positive gust placeholders.
    // No unmarked legacy gust proves availability, including positive values.
    static func windLabel(_ value: Double, available: Bool?) -> String {
        guard value.isFinite, value >= 0, available == true,
              let rounded = Int(exactly: value.rounded()) else { return "–" }
        return "\(rounded)"
    }

    struct Location: Codable, Sendable {
        let name: String
        let latitude: Double
        let longitude: Double
        let elevation: Double?
        let timezone: String
    }

    struct Units: Codable, Sendable {
        let temperature: String
        let precipitation: String
        let wind: String
        var windLabel: String {
            switch wind {
            case "kn": return "kt"
            case "kmh": return "km/h"
            case "ms": return "m/s"
            case "mph": return "mph"
            default: return "–"
            }
        }
        let sunshineDuration: String?
    }

    struct Current: Codable, Sendable {
        let time: String
        let temperature: Double
        let temperatureAvailable: Bool?
        var temperatureLabel: String {
            MIDWidgetSnapshot.temperatureLabel(temperature, temperatureAvailable: temperatureAvailable)
        }
        let apparentTemperature: Double
        let apparentTemperatureAvailable: Bool?
        let precipitation: Double
        let weatherCode: Int
        let condition: String
        let symbolName: String
        let windSpeed: Double
        let windSpeedAvailable: Bool?
        let windGust: Double
        let windGustAvailable: Bool?
        var windGustLabel: String {
            MIDWidgetSnapshot.windLabel(windGust, available: windGustAvailable)
        }
        let windDirection: Double
        let windDirectionAvailable: Bool?
        let sunshineDurationSeconds: Double?
        let isDay: Bool
    }

    struct Hour: Codable, Sendable, Identifiable {
        var id: String { time }
        let time: String
        let temperature: Double
        let temperatureAvailable: Bool?
        var temperatureLabel: String {
            MIDWidgetSnapshot.temperatureLabel(temperature, temperatureAvailable: temperatureAvailable)
        }
        let precipitationProbability: Double
        let probabilityAvailable: Bool?
        var precipitationProbabilityLabel: String {
            MIDWidgetSnapshot.probabilityLabel(precipitationProbability, probabilityAvailable: probabilityAvailable)
        }
        let weatherCode: Int
        let condition: String
        let symbolName: String
        let windSpeed: Double
        let windSpeedAvailable: Bool?
        let windGust: Double
        let windGustAvailable: Bool?
        var windGustLabel: String {
            MIDWidgetSnapshot.windLabel(windGust, available: windGustAvailable)
        }
        let windDirection: Double
        let windDirectionAvailable: Bool?
        let sunshineDurationSeconds: Double?
        let isDay: Bool
    }

    struct Day: Codable, Sendable, Identifiable {
        var id: String { date }
        let date: String
        let temperatureMax: Double
        let temperatureMaxAvailable: Bool?
        var temperatureMaxLabel: String {
            MIDWidgetSnapshot.temperatureLabel(temperatureMax, temperatureAvailable: temperatureMaxAvailable)
        }
        let temperatureMin: Double
        let temperatureMinAvailable: Bool?
        var temperatureMinLabel: String {
            MIDWidgetSnapshot.temperatureLabel(temperatureMin, temperatureAvailable: temperatureMinAvailable)
        }
        let precipitationSum: Double
        let precipitationAvailable: Bool?
        let precipitationProbabilityMax: Double
        let probabilityAvailable: Bool?
        var precipitationProbabilityLabel: String {
            MIDWidgetSnapshot.probabilityLabel(precipitationProbabilityMax, probabilityAvailable: probabilityAvailable)
        }
        let weatherCode: Int
        let condition: String
        let symbolName: String
        let windGustMax: Double
        let windGustMaxAvailable: Bool?
        let sunshineDurationSeconds: Double?
        let sunrise: String?
        let sunset: String?
    }

    struct Source: Codable, Sendable {
        let provider: String
        let model: String
        let license: String
    }

    let schema: String
    let version: String
    let generatedAt: String
    let expiresAt: String
    let location: Location
    let units: Units
    let current: Current
    let hourly: [Hour]
    let daily: [Day]
    let source: Source
}
