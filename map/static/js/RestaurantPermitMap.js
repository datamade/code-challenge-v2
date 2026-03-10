import React, { useEffect, useState, useRef } from "react"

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
  const [communityAreas, setCommunityAreas] = useState(null)
  const [filterVal, setFilterVal] = useState(2026)
  const baseUrl = useRef(window.location.origin + "/map-data/?year=")
  const [currentUrl, setCurrentUrl] = useState(baseUrl.current + filterVal)
  const [maxNumPermits, setMaxNumPermits] = useState(null)
  const [totalNumPermits, setTotalNumPermits] = useState(null)

  // Get values for community areas
  useEffect(() => {
    fetch(currentUrl)
      .then((res) => res.json())
      .then((data) => {
        let tempMaxPermits = 0

        // Give each area data on how many restaurant permits were issued within
        const areasWithData = RAW_COMMUNITY_AREAS.features.map((area) => {
          let numAreaPermits = 0
          let result = area

          // Loop through permits to assign current area values
          for (const permit of data) {
            if (permit.community_area_id == area.properties.area_numbe) {
              numAreaPermits++
            }
          }
          // Track max number of permits
          if (tempMaxPermits < numAreaPermits) {
            tempMaxPermits = numAreaPermits
          }

          result.properties.permits = numAreaPermits
          return result
        })

        // Set state
        let temp_comm_areas = Object.assign({}, RAW_COMMUNITY_AREAS)
        temp_comm_areas.features = areasWithData
        setCommunityAreas(temp_comm_areas)
        setMaxNumPermits(tempMaxPermits)
        setTotalNumPermits(data.length)
      })
  }, [setCommunityAreas, currentUrl])

  // Set url to be used for filtering
  useEffect(() => {
    setCurrentUrl(baseUrl.current + `${filterVal}`)
  }, [setCurrentUrl, filterVal])

  function setAreaInteraction(feature, layer) {
    const pcntPermits = feature.properties.permits / maxNumPermits
    layer.setStyle({
      fillOpacity: pcntPermits,
    })
    layer.on("mouseover", () => {
      layer.bindPopup(`
        <h3>${feature.properties.community}</h3>
        <p>Restaurant permits issued during ${filterVal}: ${feature.properties.permits}</p>
      `)
      layer.openPopup()
    })
  }

  return (
    <>
      <YearSelect filterVal={filterVal} setFilterVal={setFilterVal} />
      <p className="fs-4">
        Restaurant permits issued this year: {totalNumPermits || "0"}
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
        {communityAreas ? (
          <GeoJSON
            data={communityAreas}
            onEachFeature={setAreaInteraction}
            key={maxNumPermits}
          />
        ) : null}
      </MapContainer>
    </>
  )
}
