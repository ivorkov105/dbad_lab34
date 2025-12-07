rs.initiate({
  _id: "configRS",
  configsvr: true,
  members: [{ _id: 0, host: "localhost:27019" }]
})
