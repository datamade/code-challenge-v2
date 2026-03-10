import React, { useEffect, useState, useRef } from "react"
import { MapContainer, TileLayer, GeoJSON } from "react-leaflet"
import "leaflet/dist/leaflet.css"


function YearSelect({ setFilterVal }) {
  // Filter by the permit issue year for each restaurant
  // TODO: create an element that allows users to select a year between 2016 and 2026

  return
}

export default function RestaurantPermitMap() {
  const [communityAreas, setCommunityAreas] = useState(null)
  const [filterVal, setFilterVal] = useState(2026)
  const baseUrl = useRef(window.location.origin + "/map-data/?year=")
  const [currentUrl, setCurrentUrl] = useState(baseUrl.current + filterVal)
  const [maxNumPermits, setMaxNumPermits] = useState(null)
  const [totalNumPermits, setTotalNumPermits] = useState(null)

  /**
   * TODO: Use React's useEffect method as many times as needed
   * to manage all of the above state variables
   */
  useEffect(() => {
    fetch()
      .then((res) => res.json())
      .then((data) => {})
  }, [])

  function setAreaInteraction(feature, layer) {
    /**
     * TODO: use the methods below to:
     * 1) shade each area according to how many permits it had in a year
     * 2) display a popup with area details during user interaction
     */
    layer.setStyle()
    layer.on("", () => {
      layer.bindPopup("")
      layer.openPopup()
    })
  }

  return (
    <>
      <YearSelect />

      <p className="fs-4">
        Restaurant permits issued this year: {/* TODO: display this value */}
      </p>
      <p className="fs-4">
        Maximum number of restaurant permits in a single area:
        {/* TODO: display this value */}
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
        <GeoJSON
          data={communityAreas}
          onEachFeature={setAreaInteraction}
          key={maxNumPermits}
        />
      </MapContainer>
    </>
  )
}
