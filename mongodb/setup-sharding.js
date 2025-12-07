sh.addShard("shard1RS/localhost:27001");
sh.addShard("shard2RS/localhost:27002");
sh.addShard("shard3RS/localhost:27003");
sh.addShard("shard4RS/localhost:27004");

sh.enableSharding("meteor");

sh.shardCollection("meteor.sales",      { shop_id: 1 });
sh.shardCollection("meteor.inventory",  { shop_id: 1, product_id: 1 });

sh.shardCollection("meteor.shops",      { _id: "hashed" });
sh.shardCollection("meteor.products",   { _id: "hashed" });
sh.shardCollection("meteor.employees",  { _id: "hashed" });
sh.shardCollection("meteor.passports",  { _id: "hashed" });
sh.shardCollection("meteor.departments",{ _id: "hashed" });
