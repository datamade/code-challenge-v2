import React, { useEffect, useState } from "react"

import { MapContainer, TileLayer, GeoJSON } from "react-leaflet"

import "leaflet/dist/leaflet.css"

import RAW_COMMUNITY_AREAS from "../../../data/raw/community-areas.geojson"

function YearSelect({ setFilterVal }) {
  const startYear = 2026
  const years = [...Array(11).keys()].map((increment) => {
    return startYear - increment
  })

  const options = years.map((year) => {
    return (
      <option value={year} key={year}>
        {year}
      </option>
    )
  })

  return (
    <>
      <label htmlFor="yearSelect" className="fs-3">
        Filter by year:{" "}
      </label>

      <select
        id="yearSelect"
        className="form-select form-select-lg mb-3"
        onChange={(e) => setFilterVal(e.target.value)}
      >
        {options}
      </select>
    </>
  )
}

export default function RestaurantPermitMap() {

  const communityAreaColors = ["#eff3ff", "#bdd7e7", "#6baed6", "#2171b5"]

  const [currentYearData, setCurrentYearData] = useState([])
  const [year, setYear] = useState(2026)
  const [totalPermits, setTotalPermits] = useState(0)
  const [maxNumPermits, setMaxNumPermits] = useState(0)

  const yearlyDataEndpoint = `/map-data/?year=${year}`

  /**
   Fetch permit data whenever the selected year changes
   */
  useEffect(() => {
    fetch(yearlyDataEndpoint)
      .then((res) => res.json())
      .then((data) => {

        setCurrentYearData(data)

        // Calculate total permits across all areas
        const total = data.reduce((sum, area) => sum + area.num_permits, 0)
        setTotalPermits(total)

        // Find the maximum permits in any one area
        const max = Math.max(...data.map((a) => a.num_permits))
        setMaxNumPermits(max)
      })

  }, [yearlyDataEndpoint])


  /**
   Returns a color depending on how large the permit percentage is
   */
  function getColor(percentageOfPermits) {

    if (percentageOfPermits > 0.5) return communityAreaColors[3]
    if (percentageOfPermits > 0.25) return communityAreaColors[2]
    if (percentageOfPermits > 0.1) return communityAreaColors[1]

    return communityAreaColors[0]
  }


  /**
   Apply color and popup behavior to each map polygon
   */
  function setAreaInteraction(feature, layer) {

    const areaName = feature.properties.name

    // Find the permit data for this community area
    const areaData = currentYearData.find((a) => a.name === areaName)

    const permitCount = areaData ? areaData.num_permits : 0

    // Determine percentage of total permits
    const percentage = totalPermits > 0 ? permitCount / totalPermits : 0

    // Shade the polygon
    layer.setStyle({
      fillColor: getColor(percentage),
      fillOpacity: 0.7,
      color: "#555",
      weight: 1
    })

    // Show popup when hovering
    layer.on("mouseover", () => {
      layer.bindPopup(`${areaName}: ${permitCount} permits`)
      layer.openPopup()
    })
  }

  return (
    <>
      <YearSelect filterVal={year} setFilterVal={setYear} />

      <p className="fs-4">
        Restaurant permits issued this year: {totalPermits}
      </p>

      <p className="fs-4">
        Maximum number of restaurant permits in a single area: {maxNumPermits}
      </p>

      <MapContainer
        id="restaurant-map"
        center={[41.88, -87.62]}
        zoom={10}
      >

        <TileLayer
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
          url="https://{s}.basemaps.cartocdn.com/light_all/{z}/{x}/{y}@2x.png"
        />

        {currentYearData.length > 0 ? (
          <GeoJSON
            data={RAW_COMMUNITY_AREAS}
            onEachFeature={setAreaInteraction}
            key={maxNumPermits}
          />
        ) : null}

      </MapContainer>
    </>
  )
}