import React, { useEffect, useState } from "react"

import { MapContainer, TileLayer, GeoJSON } from "react-leaflet"

import "leaflet/dist/leaflet.css"

import RAW_COMMUNITY_AREAS from "../../../data/raw/community-areas.geojson"

function titleCase(s){
    return s.toLowerCase().split(" ").map(w => w.charAt(0).toUpperCase() + w.slice(1)).join(" ");
}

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
  //the first of the provided colors didn't really show up
  const communityAreaColors = ["#080808","#51127c","#b73779", "#fc8961"];
  const [maxNumPermits, setMaxNumPermits] = useState(0);
  const [totalNumPermits, setTotalNumPermits] = useState(0);
  const [maxNumPermitsAreaName, setMaxNumPermitsAreaName] = useState("");
  const [currentYearData, setCurrentYearData] = useState([]);
  const [year, setYear] = useState(2026);

  const yearlyDataEndpoint = `/map-data/?year=${year}`;

  useEffect(() => {
      let ignore = false;
      fetch(yearlyDataEndpoint)
        .then((res) => res.json())
        .then((data) => {
          if (!ignore){
              setCurrentYearData(data);
              let tempMaxNumPermits = 0;
              let tempTotalNumPermits = 0;
              let tempMaxNumPermitsAreaName = "";
              for (const commArea of data) {
                  if (commArea.num_permits > tempMaxNumPermits){
                      tempMaxNumPermitsAreaName = titleCase(commArea.name);
                  }
                  else if (commArea.num_permits === tempMaxNumPermits){
                      tempMaxNumPermitsAreaName += ", " + titleCase(commArea.name);
                  }
                  tempMaxNumPermits = Math.max(tempMaxNumPermits, commArea.num_permits);
                  tempTotalNumPermits += commArea.num_permits;
              }
              setMaxNumPermits(tempMaxNumPermits);
              setTotalNumPermits(tempTotalNumPermits);
              setMaxNumPermitsAreaName(tempMaxNumPermitsAreaName);
          }
      });
    return () => {
        ignore = true;
    };
  }, [yearlyDataEndpoint]);

  function getColor(percentageOfPermits) {
      //a bit too much of the lowest level with even spacing...
      return percentageOfPermits > 0.7 ? communityAreaColors[3] :
             percentageOfPermits > 0.4 ? communityAreaColors[2] :
             percentageOfPermits > 0.2 ? communityAreaColors[1] :
             communityAreaColors[0];
  }

  function setAreaInteraction(feature, layer) {
    //change - currentYearData SHOULD be a list in best practice. Find the right community in a loop here I suppose
    let dataFeature = {};
    let commLocated = false;
    let featureColor = "";
    for (const commArea of currentYearData) {
        if (feature.properties.community === commArea.name) {
            dataFeature = commArea;
            commLocated = true;
            break;
        }
    }

    if (!commLocated){
        console.warn("Community area " + feature.properties.community + " not found!");
        dataFeature.num_permits = 0;
    }
    featureColor = getColor(dataFeature.num_permits/maxNumPermits);
    layer.setStyle({color: featureColor});
    layer.on("mouseover", () => {
      layer.bindPopup(titleCase(String(feature.properties.community))+": "+dataFeature.num_permits + " permits issued");
      layer.openPopup();
    })
  }

  return (
    <>
      <YearSelect filterVal={year} setFilterVal={setYear} />
      <p className="fs-4">
        Restaurant permits issued this year: {totalNumPermits}
      </p>
      <p className="fs-4">
        Maximum number of restaurant permits in a single area: {maxNumPermits} ({maxNumPermitsAreaName})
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
