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
  const communityAreaColors = ["#eff3ff", "#bdd7e7", "#6baed6", "#2171b5"]

  const [currentYearData, setCurrentYearData] = useState({
    "mapData": {},
    "maxNumPermits": 0,
    "totalPermits": 0,
  })
  const [year, setYear] = useState(2026)

  const yearlyDataEndpoint = `/map-data/?year=${year}`


  useEffect(() => {
    fetch(yearlyDataEndpoint)
      .then((res) => res.json())
      .then((data) => {
        /**
         * TODO: Fetch the data needed to supply to map with data
         */


        // After fetching data, push number of permits to a list for summing and finding max number 
        var permitNumberList = [];
        for (const ca of data) {
          permitNumberList.push(Number(ca["num_permits"]));
        }
        // console.log(permitNumberList, typeof(permitNumberList[0]));

        
        const maxNumPermits = Math.max(...permitNumberList); // Calculate max permit number for year
        const totalPermits = permitNumberList.reduce((sum, i) => sum + i, 0); // Calculate total permit number for year
        
        // Stage each CA's name, permits as percentage of max permits, and number of permits in a dictionary
        const mapData = {}
        data.forEach(element => {
          mapData[element['area_id']] = {
            'name': element['name'],
            'percentage': element['num_permits'] / maxNumPermits,
            'number': element['num_permits'],
          };
        });


        // Set state with these new statistics
        const toSet = {
          "maxNumPermits": maxNumPermits,
          "totalPermits": totalPermits,
          "mapData": mapData
        };

        //console.log(toSet);
        setCurrentYearData(toSet)
        //console.log(currentYearData);
      })
  }, [yearlyDataEndpoint])


  function getColor(percentageOfPermits) {
    /**
     * TODO: Use this function in setAreaInteraction to set a community 
     * area's color using the communityAreaColors constant above
     */

    console.log("cur percent", percentageOfPermits);
    console.log("max percent", currentYearData["maxNumPermits"] / currentYearData["totalPermits"]);

    // Recall that percentage = a CA's number of permits divided by the max permits per CA issued that year
    // The highest permit count CA will have the darkest color, and we scale other CAs in relation to 
    // That region (the maximum). Since there are four colors, we multiply by three (divide by a third) and 
    // round to calculate the index that chooses the region's color. 
    const index = Math.round((percentageOfPermits * 3));
    console.log(index);
    
    return communityAreaColors[index];

  }

  function setAreaInteraction(feature, layer) {
    /**
     * TODO: Use the methods below to:
     * 1) Shade each community area according to what percentage of 
     * permits were issued there in the selected year
     * 2) On hover, display a popup with the community area's raw 
     * permit count for the year
     */

    console.log(feature.properties["area_num_1"]);

    // Retrieve CA's data from state using the area number (also in the "properties" of geojson data)
    // Retrieve the color
    const ca = currentYearData["mapData"][feature["properties"]["area_num_1"]]
    const color = getColor(ca["percentage"]);
    console.log(color)

    // Set the region's style with the color
    layer.setStyle({
      weight: 2,
      color: '#000000',
      fillColor: color,
      dashArray: '1',
      fillOpacity: 1,

    })

    // Pop ups will include the name of the CA and the number of permits issued that year
    layer.on("mouseover", () => {       
      const popupDisplay = `
        <b>${ca["name"]}</b> <br>
        Permits issued: ${ca["number"]}
      `;
      layer.bindPopup(popupDisplay);
      layer.openPopup();
    })
  }

  console.log(currentYearData)

  return (
    <>
      <YearSelect filterVal={year} setFilterVal={setYear} />
      <p className="fs-4">
        Restaurant permits issued this year: {currentYearData["totalPermits"]}
      </p>
      <p className="fs-4">
        Maximum number of restaurant permits in a single area: {currentYearData["maxNumPermits"]}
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
        {Object.keys(currentYearData['mapData']).length > 0 ? (

          <GeoJSON
            data={RAW_COMMUNITY_AREAS}
            onEachFeature={setAreaInteraction}
            key={JSON.stringify(currentYearData)}
          />
        ) : null}
      </MapContainer>
    </>
  )
}
