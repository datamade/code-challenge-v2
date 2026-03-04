import React from "react"
import { createRoot } from "react-dom/client"

import RestaurantMap from "./RestaurantMap"

const container = document.getElementById("map")
const root = createRoot(container)
root.render(<RestaurantMap />)
