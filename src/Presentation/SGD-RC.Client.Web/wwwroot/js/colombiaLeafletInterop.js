window.sgdrcColombiaMap = (function () {
    const instances = {};

    function getTerritory(departmentName, departmentTerritory) {
        if (!departmentName) return "central";
        const normalized = departmentName.trim().toUpperCase();
        return departmentTerritory[normalized] || departmentTerritory[departmentName] || "central";
    }

    function render(elementId, config, dotNetRef) {
        const container = document.getElementById(elementId);
        if (!container || typeof L === "undefined") return;

        // Limpiar instancia previa si existe
        if (instances[elementId]) {
            instances[elementId].map.remove();
            delete instances[elementId];
        }

        const map = L.map(elementId, {
            zoomControl: false,
            dragging: false,
            scrollWheelZoom: false,
            doubleClickZoom: false,
            touchZoom: false,
            boxZoom: false,
            keyboard: false,
            attributionControl: false
        });

        map.fitBounds([[-4.5, -82], [13.7, -66.4]], { padding: [28, 28] });

        const state = {
            map,
            selectedId: config.selectedId,
            territories: config.territories,
            departmentTerritory: config.departmentTerritory,
            territoryCoordinates: config.territoryCoordinates,
            geoJsonLayer: null,
            markers: {}
        };

        const findTerritory = (id) =>
            state.territories.find(t => t.id === id) || state.territories[0];

        const styleDepartment = (feature) => {
            const deptName = feature?.properties?.DPTO_CNMBR ?? "";
            const territoryId = getTerritory(deptName, state.departmentTerritory);
            const territory = findTerritory(territoryId);
            const isSelected = territoryId === state.selectedId;

            return {
                color: isSelected ? "#002E6D" : "#FFFFFF",
                weight: isSelected ? 2.5 : 1.2,
                fillColor: territory.color,
                fillOpacity: isSelected ? 0.88 : 0.62
            };
        };

        const onEachDepartment = (feature, layer) => {
            const deptName = feature?.properties?.DPTO_CNMBR ?? "";
            const territoryId = getTerritory(deptName, state.departmentTerritory);
            const territory = findTerritory(territoryId);

            layer.bindTooltip(
                `<strong>${deptName}</strong><br/><span>${territory.name}</span>`,
                { sticky: true, className: "department-tooltip" }
            );

            layer.on("click", () => {
                dotNetRef.invokeMethodAsync("OnTerritorySelectedFromJs", territoryId);
            });
        };

        if (config.geoJson) {
            state.geoJsonLayer = L.geoJSON(config.geoJson, {
                style: styleDepartment,
                onEachFeature: onEachDepartment
            }).addTo(map);
        }

        state.territories.forEach(territory => {
            const coords = state.territoryCoordinates[territory.id];
            if (!coords) return;

            const isSelected = territory.id === state.selectedId;
            const marker = L.circleMarker(coords, {
                radius: isSelected ? 9 : 6,
                color: "#FFFFFF",
                weight: isSelected ? 3 : 2,
                fillColor: territory.color,
                fillOpacity: 1
            }).addTo(map);

            marker.bindTooltip(
                `<strong>${territory.name}</strong><br/><span>${territory.cases} expedientes activos</span>`,
                { direction: "top", offset: [0, -7] }
            );

            marker.on("click", () => {
                dotNetRef.invokeMethodAsync("OnTerritorySelectedFromJs", territory.id);
            });

            state.markers[territory.id] = marker;
        });

        instances[elementId] = state;
    }

    function updateSelection(elementId, selectedId) {
        const state = instances[elementId];
        if (!state) return;

        state.selectedId = selectedId;

        if (state.geoJsonLayer) {
            state.geoJsonLayer.setStyle((feature) => {
                const deptName = feature?.properties?.DPTO_CNMBR ?? "";
                const territoryId = getTerritory(deptName, state.departmentTerritory);
                const territory = state.territories.find(t => t.id === territoryId) || state.territories[0];
                const isSelected = territoryId === state.selectedId;

                return {
                    color: isSelected ? "#002E6D" : "#FFFFFF",
                    weight: isSelected ? 2.5 : 1.2,
                    fillColor: territory.color,
                    fillOpacity: isSelected ? 0.88 : 0.62
                };
            });
        }

        state.territories.forEach(territory => {
            const marker = state.markers[territory.id];
            if (!marker) return;
            const isSelected = territory.id === selectedId;
            marker.setRadius(isSelected ? 9 : 6);
            marker.setStyle({
                weight: isSelected ? 3 : 2,
                fillColor: territory.color
            });
        });
    }

    function dispose(elementId) {
        if (instances[elementId]) {
            instances[elementId].map.remove();
            delete instances[elementId];
        }
    }

    return { render, updateSelection, dispose };
})();