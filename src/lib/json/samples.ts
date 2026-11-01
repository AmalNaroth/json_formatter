export interface JsonSample {
  id: string;
  name: string;
  description: string;
  json: string;
}

export const SAMPLE_JSON_DOCUMENTS: JsonSample[] = [
  {
    id: "nested-brackets",
    name: "Deep Nesting (VS Code Brackets)",
    description: "Multi-level nested objects and arrays designed to test bracket pair colorization and guides",
    json: JSON.stringify(
      {
        company: "Quantum Software Labs",
        version: "3.2.0",
        active: true,
        meta: {
          datacenter: {
            region: "ap-south-1",
            coordinates: {
              latitude: 9.9312,
              longitude: 76.2673,
              precision: {
                level: "high",
                satellites: [
                  { id: "SAT-A1", signal: 98.4, active: true },
                  { id: "SAT-B2", signal: 92.1, active: true },
                  { id: "SAT-C3", signal: 87.5, active: false }
                ]
              }
            }
          }
        },
        services: [
          {
            name: "api-gateway",
            port: 8080,
            routes: [
              { path: "/v1/auth", rateLimit: { max: 100, windowMs: 60000 } },
              { path: "/v1/format", rateLimit: { max: 500, windowMs: 60000 } }
            ]
          },
          {
            name: "bracket-engine",
            port: 9090,
            features: ["colorization", "guides", "breadcrumbs", "scope-inspection"]
          }
        ]
      },
      null,
      2
    ),
  },
  {
    id: "user-profile",
    name: "User Profile & Settings",
    description: "Standard application user account with permissions and preferences",
    json: JSON.stringify(
      {
        id: "usr_99812",
        username: "amal_naroth",
        fullName: "Amal Naroth",
        email: "amal@example.com",
        role: "Senior Staff Engineer",
        verified: true,
        preferences: {
          theme: "dark",
          language: "en-US",
          notifications: {
            email: true,
            push: false,
            frequency: "daily"
          },
          editor: {
            bracketPairColorization: true,
            tabSize: 2,
            minimap: true
          }
        },
        teams: ["Platform Architecture", "Developer Tools", "Performance Engineering"],
        lastLogin: "2026-11-01T18:30:00Z"
      },
      null,
      2
    ),
  },
  {
    id: "ecommerce-catalog",
    name: "E-Commerce Catalog & Inventory",
    description: "Products with SKU variations, pricing, inventory levels, and ratings",
    json: JSON.stringify(
      {
        store: "DevHardware Store",
        currency: "USD",
        updatedAt: "2026-11-01T12:00:00Z",
        products: [
          {
            sku: "KB-MECH-PRO",
            title: "Ergonomic Mechanical Keyboard",
            price: 189.99,
            discount: 0.15,
            inStock: true,
            rating: { average: 4.8, reviewCount: 342 },
            tags: ["ergonomic", "wireless", "hot-swap"],
            variants: [
              { color: "Matte Black", switchType: "Linear Red", stock: 45 },
              { color: "Retro Gray", switchType: "Tactile Brown", stock: 12 }
            ]
          },
          {
            sku: "MN-4K-OLED",
            title: "32-inch 4K OLED Developer Monitor",
            price: 799.0,
            discount: null,
            inStock: true,
            rating: { average: 4.9, reviewCount: 128 },
            tags: ["4k", "oled", "type-c", "hdr"],
            variants: [
              { color: "Carbon Silver", stand: "Ergo Arm", stock: 18 }
            ]
          }
        ]
      },
      null,
      2
    ),
  },
  {
    id: "geojson-features",
    name: "GeoJSON Spatial Coordinates",
    description: "Real-world GeoJSON FeatureCollection with polygon and point geometries",
    json: JSON.stringify(
      {
        type: "FeatureCollection",
        features: [
          {
            type: "Feature",
            id: 101,
            properties: {
              name: "Infopark Kochi",
              category: "Technology Park",
              founded: 2004,
              companiesCount: 450
            },
            geometry: {
              type: "Point",
              coordinates: [76.3582, 10.0159]
            }
          },
          {
            type: "Feature",
            id: 102,
            properties: {
              name: "Kochi SmartCity",
              category: "SEZ",
              founded: 2011
            },
            geometry: {
              type: "Polygon",
              coordinates: [
                [
                  [76.365, 10.012],
                  [76.372, 10.015],
                  [76.368, 10.02],
                  [76.365, 10.012]
                ]
              ]
            }
          }
        ]
      },
      null,
      2
    ),
  },
  {
    id: "malformed-sample",
    name: "Malformed JSON (Test Validator)",
    description: "Intentionally broken JSON with missing quotes and trailing comma to demonstrate validator jump-to-error",
    json: `{\n  "service": "analytics",\n  "enabled": true,\n  "endpoints": [\n    {\n      "id": "event_stream",\n      port: 8081,\n      "bufferSize": 1024,\n    }\n  ]\n}`,
  },
];

