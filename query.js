// // Tech professionals network
// CREATE (gourav:Person {userId: 1, name: 'Gourav'})
// CREATE (rahul:Person {userId: 2, name: 'Rahul Sharma'})
// CREATE (priya:Person {userId: 3, name: 'Priya Singh'})
// CREATE (amit:Person {userId: 4, name: 'Amit Kumar'})
// CREATE (neha:Person {userId: 5, name: 'Neha Gupta'})
// CREATE (vikram:Person {userId: 6, name: 'Vikram Patel'})
// CREATE (ananya:Person {userId: 7, name: 'Ananya Rao'})
// CREATE (rohan:Person {userId: 8, name: 'Rohan Mehta'})
// CREATE (sneha:Person {userId: 9, name: 'Sneha Joshi'})
// CREATE (arjun:Person {userId: 10, name: 'Arjun Nair'})
// CREATE (kavya:Person {userId: 11, name: 'Kavya Reddy'})
// CREATE (siddharth:Person {userId: 12, name: 'Siddharth Iyer'})
// CREATE (pooja:Person {userId: 13, name: 'Pooja Verma'})
// CREATE (karan:Person {userId: 14, name: 'Karan Malhotra'})
// CREATE (divya:Person {userId: 15, name: 'Divya Nair'})

// // Gourav 1st degree (direct connections)
// CREATE (gourav)-[:CONNECTED_TO]->(rahul)
// CREATE (gourav)-[:CONNECTED_TO]->(priya)
// CREATE (gourav)-[:CONNECTED_TO]->(amit)
// CREATE (gourav)-[:CONNECTED_TO]->(neha)

// // Rahul's connections → Gourav's 2nd degree
// CREATE (rahul)-[:CONNECTED_TO]->(vikram)
// CREATE (rahul)-[:CONNECTED_TO]->(ananya)
// CREATE (rahul)-[:CONNECTED_TO]->(rohan)

// // Priya's connections → Gourav's 2nd degree
// CREATE (priya)-[:CONNECTED_TO]->(sneha)
// CREATE (priya)-[:CONNECTED_TO]->(arjun)

// // Amit's connections → Gourav's 2nd degree
// CREATE (amit)-[:CONNECTED_TO]->(kavya)
// CREATE (amit)-[:CONNECTED_TO]->(siddharth)

// // Neha's connections → Gourav's 2nd degree
// CREATE (neha)-[:CONNECTED_TO]->(pooja)

// // 3rd degree / outside network
// CREATE (vikram)-[:CONNECTED_TO]->(karan)
// CREATE (sneha)-[:CONNECTED_TO]->(divya)
// CREATE (karan)-[:CONNECTED_TO]->(divya)
