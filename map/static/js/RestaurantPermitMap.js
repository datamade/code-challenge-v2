import React, { useEffect, useState } from "react"

import { MapContainer, TileLayer, GeoJSON } from "react-leaflet"

import "leaflet/dist/leaflet.css"

import RAW_COMMUNITY_AREAS from "../../../data/raw/community-areas.geojson"

function YearSelect({ setFilterVal }) {
  // Filter by the permit issue year for each restaurant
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
  const [currentYearData, setCurrentYearData] = useState([])
  const [year, setYear] = useState(2026)

  const currentUrl = `/map-data/?year=${year}`

  const totalPermits = currentYearData.reduce(
    (acc, curr) => acc + curr.num_permits,
    0
  )
  const maxNumPermits = Math.max(...currentYearData.map((c) => c.num_permits))

  const communityAreaDict = Object.fromEntries(
    currentYearData.map((d) => [d.name, d])
  )

  // Get values for community areas
  useEffect(() => {
    fetch(currentUrl)
      .then((res) => res.json())
      .then((data) => setCurrentYearData(data))
  }, [currentUrl])

  function setAreaInteraction(feature, layer) {
    const thisAreaData = communityAreaDict[feature.properties.community],
      numPermits = thisAreaData.num_permits,
      pcntPermits = numPermits / maxNumPermits
    layer.setStyle({
      fillOpacity: pcntPermits,
    })
    layer.on("mouseover", () => {
      layer.bindPopup(`
        <h3>${feature.properties.community}</h3>
        <p>Restaurant permits issued during ${year}: ${thisAreaData.num_permits}</p>
      `)
      layer.openPopup()
    })
  }

  return (
    <>
      <YearSelect filterVal={year} setFilterVal={setYear} />
      <p className="fs-4">
        Restaurant permits issued this year: {totalPermits || "0"}
      </p>
      <p className="fs-4">
        Maximum number of restaurant permits in a single area:
        {" " + (maxNumPermits || "0")}
      </p>
      <MapContainer
        id="restaurant-map"
        center={[41.88, -87.62]}
        zoom={10}
        scrollWheelZoom={false}
      >
        <TileLayer
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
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
