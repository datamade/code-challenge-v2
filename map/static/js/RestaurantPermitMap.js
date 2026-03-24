import React, { useEffect, useMemo, useState } from "react"
import { MapContainer, TileLayer, GeoJSON } from "react-leaflet"

import "leaflet/dist/leaflet.css"

import RAW_COMMUNITY_AREAS from "../../../data/raw/community-areas.geojson"

function YearSelect({ filterVal, setFilterVal }) {
  const startYear = 2026
  const years = [...Array(11).keys()].map((increment) => startYear - increment)

  return (
    <div>
      <label htmlFor="yearSelect" className="form-label fw-semibold mb-2" style={styles.selectLabel}>
        Filter by permit year
      </label>
      <select
        id="yearSelect"
        className="form-select form-select-lg"
        value={filterVal}
        onChange={(e) => setFilterVal(Number(e.target.value))}
        style={styles.select}
      >
        {years.map((year) => (
          <option value={year} key={year}>
            {year}
          </option>
        ))}
      </select>
    </div>
  )
}

function StatCard({ label, value, accent }) {
  return (
    <div
      style={{
        ...styles.statCard,
        borderTop: `4px solid ${accent}`,
      }}
    >
      <div style={styles.statLabel}>{label}</div>
      <div style={styles.statValue}>{value}</div>
    </div>
  )
}

function Legend({ colors }) {
  const legendItems = [
    { label: "Low", color: colors[0] },
    { label: "Moderate", color: colors[1] },
    { label: "High", color: colors[2] },
    { label: "Very high", color: colors[3] },
  ]

  return (
    <div style={styles.legend}>
      {legendItems.map((item) => (
        <div key={item.label} style={styles.legendItem}>
          <span
            style={{
              ...styles.legendSwatch,
              backgroundColor: item.color,
            }}
          />
          {item.label}
        </div>
      ))}
    </div>
  )
}

export default function RestaurantPermitMap() {
  const communityAreaColors = ["#eff3ff", "#bdd7e7", "#6baed6", "#2171b5"]

  const [currentYearData, setCurrentYearData] = useState([])
  const [year, setYear] = useState(2026)
  const [isLoading, setIsLoading] = useState(false)
  const [fetchError, setFetchError] = useState("")

  const yearlyDataEndpoint = `/map-data/?year=${year}`

  useEffect(() => {
    setIsLoading(true)
    setFetchError("")

    fetch(yearlyDataEndpoint)
      .then((res) => {
        if (!res.ok) {
          throw new Error(`Failed to load map data for ${year}`)
        }
        return res.json()
      })
      .then((data) => {
        setCurrentYearData(data)
      })
      .catch((error) => {
        setFetchError(error.message)
      })
      .finally(() => {
        setIsLoading(false)
      })
  }, [yearlyDataEndpoint, year])

  const dataByAreaId = useMemo(() => {
    return currentYearData.reduce((acc, area) => {
      acc[String(area.area_id)] = area
      return acc
    }, {})
  }, [currentYearData])

  const totalPermits = useMemo(() => {
    return currentYearData.reduce((sum, area) => sum + area.num_permits, 0)
  }, [currentYearData])

  const maxNumPermits = useMemo(() => {
    if (currentYearData.length === 0) {
      return 0
    }

    return Math.max(...currentYearData.map((area) => area.num_permits))
  }, [currentYearData])

  function getFeatureAreaId(feature) {
    return String(
      feature?.properties?.area_numbe ??
        feature?.properties?.AREA_NUMBE ??
        feature?.properties?.area_id
    )
  }

  function getFeatureName(feature) {
    return (
      feature?.properties?.community ??
      feature?.properties?.COMMUNITY ??
      feature?.properties?.name ??
      "Unknown area"
    )
  }

  function getColor(percentageOfPermits) {
    if (percentageOfPermits === 0) {
      return communityAreaColors[0]
    }
    if (percentageOfPermits <= 0.25) {
      return communityAreaColors[0]
    }
    if (percentageOfPermits <= 0.5) {
      return communityAreaColors[1]
    }
    if (percentageOfPermits <= 0.75) {
      return communityAreaColors[2]
    }
    return communityAreaColors[3]
  }

  function setAreaInteraction(feature, layer) {
    const areaId = getFeatureAreaId(feature)
    const areaName = getFeatureName(feature)
    const matchedArea = dataByAreaId[areaId]

    const numPermits = matchedArea ? matchedArea.num_permits : 0
    const percentageOfPermits =
      maxNumPermits > 0 ? numPermits / maxNumPermits : 0

    const baseStyle = {
      fillColor: getColor(percentageOfPermits),
      fillOpacity: 0.82,
      color: "#475569",
      weight: 1.2,
    }

    const hoverStyle = {
      fillColor: getColor(percentageOfPermits),
      fillOpacity: 0.92,
      color: "#1e293b",
      weight: 2,
    }

    layer.setStyle(baseStyle)

    layer.on("mouseover", () => {
      layer.setStyle(hoverStyle)
      layer.bindPopup(`
        <div style="min-width: 180px;">
          <div style="font-size: 14px; font-weight: 700; color: #111827; margin-bottom: 6px;">
            ${areaName}
          </div>
          <div style="font-size: 13px; color: #374151;">
            <strong>Year:</strong> ${year}
          </div>
          <div style="font-size: 13px; color: #374151;">
            <strong>Permits issued:</strong> ${numPermits}
          </div>
        </div>
      `)
      layer.openPopup()
    })

    layer.on("mouseout", () => {
      layer.setStyle(baseStyle)
      layer.closePopup()
    })
  }

  return (
    <div style={styles.page}>
      <div className="container" style={styles.container}>
        <div style={styles.headerBlock}>
          <div style={styles.eyebrow}>DataMade Code Challenge</div>
          <h1 style={styles.title}>Chicago Restaurant Permits by Community Area</h1>
          <p style={styles.subtitle}>
            Explore how new restaurant permits were distributed across Chicago
            community areas for a selected year. The map is shaded by permit
            concentration, and hovering over an area reveals its permit count.
          </p>
        </div>

        <div className="row g-4 mb-4">
          <div className="col-12 col-lg-4">
            <div style={styles.panel}>
              <YearSelect filterVal={year} setFilterVal={setYear} />
              <Legend colors={communityAreaColors} />
            </div>
          </div>

          <div className="col-12 col-sm-6 col-lg-4">
            <StatCard
              label={`Total permits issued in ${year}`}
              value={totalPermits}
              accent="#2563eb"
            />
          </div>

          <div className="col-12 col-sm-6 col-lg-4">
            <StatCard
              label="Highest permit count in one area"
              value={maxNumPermits}
              accent="#0f766e"
            />
          </div>
        </div>

        {fetchError ? (
          <div style={styles.errorBanner}>
            {fetchError}
          </div>
        ) : null}

        <div style={styles.mapShell}>
          <div style={styles.mapFrame}>
            {isLoading ? (
              <div style={styles.loadingPill}>Loading {year} data...</div>
            ) : null}

            <MapContainer
              id="restaurant-map"
              center={[41.88, -87.62]}
              zoom={10}
              style={styles.map}
            >
              <TileLayer
                attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
                url="https://{s}.basemaps.cartocdn.com/light_all/{z}/{x}/{y}@2x.png"
              />
              {currentYearData.length > 0 ? (
                <GeoJSON
                  data={RAW_COMMUNITY_AREAS}
                  onEachFeature={setAreaInteraction}
                  key={`${year}-${maxNumPermits}`}
                />
              ) : null}
            </MapContainer>
          </div>
        </div>
      </div>
    </div>
  )
}

const styles = {
  page: {
    minHeight: "100vh",
    background: "linear-gradient(180deg, #f8fafc 0%, #eef2f7 50%, #f8fafc 100%)",
    padding: "2rem 1rem 3rem",
  },
  container: {
    maxWidth: "1200px",
  },
  headerBlock: {
    marginBottom: "1.5rem",
  },
  eyebrow: {
    fontSize: "0.85rem",
    fontWeight: 700,
    letterSpacing: "0.08em",
    textTransform: "uppercase",
    color: "#2563eb",
    marginBottom: "0.4rem",
  },
  title: {
    fontSize: "clamp(2rem, 4vw, 3rem)",
    fontWeight: 700,
    color: "#0f172a",
    marginBottom: "0.65rem",
  },
  subtitle: {
    maxWidth: "780px",
    fontSize: "1rem",
    color: "#475569",
    marginBottom: 0,
    lineHeight: 1.65,
  },
  panel: {
    background: "#ffffff",
    border: "1px solid #e5e7eb",
    borderRadius: "18px",
    padding: "1.25rem",
    boxShadow: "0 12px 30px rgba(15, 23, 42, 0.06)",
    height: "100%",
  },
  selectLabel: {
    color: "#1f2937",
    fontSize: "1rem",
  },
  select: {
    borderRadius: "12px",
    border: "1px solid #d0d7de",
    boxShadow: "none",
  },
  statCard: {
    background: "#ffffff",
    border: "1px solid #e5e7eb",
    borderRadius: "16px",
    padding: "1rem 1.1rem",
    boxShadow: "0 10px 25px rgba(15, 23, 42, 0.06)",
    minHeight: "112px",
  },
  statLabel: {
    fontSize: "0.9rem",
    fontWeight: 600,
    color: "#4b5563",
    marginBottom: "0.45rem",
  },
  statValue: {
    fontSize: "2rem",
    fontWeight: 700,
    lineHeight: 1.1,
    color: "#111827",
  },
  legend: {
    display: "flex",
    flexWrap: "wrap",
    gap: "0.85rem",
    marginTop: "1rem",
  },
  legendItem: {
    display: "flex",
    alignItems: "center",
    gap: "0.5rem",
    color: "#4b5563",
    fontSize: "0.92rem",
    fontWeight: 500,
  },
  legendSwatch: {
    width: "16px",
    height: "16px",
    borderRadius: "4px",
    border: "1px solid #cbd5e1",
    display: "inline-block",
  },
  errorBanner: {
    background: "#fef2f2",
    color: "#991b1b",
    border: "1px solid #fecaca",
    borderRadius: "14px",
    padding: "0.95rem 1rem",
    marginBottom: "1rem",
    fontWeight: 500,
  },
  mapShell: {
    background: "#ffffff",
    border: "1px solid #e5e7eb",
    borderRadius: "20px",
    padding: "0.85rem",
    boxShadow: "0 18px 40px rgba(15, 23, 42, 0.08)",
  },
  mapFrame: {
    borderRadius: "16px",
    overflow: "hidden",
    background: "#e2e8f0",
    position: "relative",
  },
  loadingPill: {
    position: "absolute",
    top: "16px",
    right: "16px",
    zIndex: 1000,
    background: "rgba(255, 255, 255, 0.95)",
    color: "#334155",
    border: "1px solid #e2e8f0",
    borderRadius: "999px",
    padding: "0.45rem 0.8rem",
    fontSize: "0.9rem",
    fontWeight: 600,
    boxShadow: "0 8px 18px rgba(15, 23, 42, 0.08)",
  },
  map: {
    height: "72vh",
    minHeight: "560px",
    width: "100%",
  },
}