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

  const maxNumPermits = currentYearData?.reduce((accumulator, currentValue) => {
    return Math.max(accumulator, currentValue.num_permits);
  }, 0)


  const totalNumPermits = currentYearData?.reduce((accumulator, currentValue) => {
    return accumulator + currentValue.num_permits;
  }, 0)

  const hashDataYear = new Map(currentYearData.map((value) => [value.name, value.num_permits])); 

  const yearlyDataEndpoint = `/map-data/?year=${year}`


  useEffect(() => {
    fetch("http://localhost:8000" + yearlyDataEndpoint)
      .then((res) => res.json())
      .then((data) => {
        setCurrentYearData(data);
      })
  }, [yearlyDataEndpoint])


  function getColor(percentageOfPermits) {
    const communityAreaColors = ["#1165ff", "#00cf23", "#f0ff19", "#f50909"]

    let color;
    if (percentageOfPermits > 75) {
      color = communityAreaColors[3]
    } else if (percentageOfPermits > 50) {
      color = communityAreaColors[2] 
    } else if (percentageOfPermits > 25) {
      color = communityAreaColors[1]
    } else {
      color = communityAreaColors[0]
    } 

    return color
  }

  function setAreaInteraction(feature, layer) {

    let num_permits = hashDataYear.get(feature.properties.community)
    let num_permits_percentage = num_permits / maxNumPermits * 100

    layer.setStyle({fillColor: getColor(num_permits_percentage), fillOpacity: "0.2"})
    layer.on("mouseover", () => {
      layer.bindPopup(`Community: ${feature.properties.community} Permits: ${num_permits}`)
      layer.openPopup()
    })
  }

  return (
    <>
      <YearSelect filterVal={year} setFilterVal={setYear} />
      <p className="fs-4">
        Restaurant permits issued this year: {totalNumPermits}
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
