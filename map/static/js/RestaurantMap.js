import React from "react"

import { MapContainer, TileLayer, Marker, Popup, GeoJSON } from "react-leaflet"

import "leaflet/dist/leaflet.css"

import COMMUNITY_AREAS from "../../../data/raw/community-areas.geojson"
// import RESTAURANT_DATA from "../../../data/raw/chicago-restaurants.csv"

export default function RestaurantMap() {
  console.log(COMMUNITY_AREAS)
  return (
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
      <GeoJSON data={COMMUNITY_AREAS} />
      <Marker position={[51.505, -0.09]}>
        <Popup>
          A pretty CSS3 popup. <br /> Easily customizable.
        </Popup>
      </Marker>
    </MapContainer>
  )
}
