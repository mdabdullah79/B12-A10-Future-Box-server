const express = require('express')
const cors = require('cors')
const { MongoClient, ServerApiVersion, ObjectId } = require('mongodb'); // 👈 FIXED: Added ObjectId
const app = express()
const port = 3000

app.use(cors())
app.use(express.json())

const uri = "mongodb+srv://pawmart:vyDblcAR51ad2jHW@cluster0.d3qc8p7.mongodb.net/?appName=Cluster0";

const client = new MongoClient(uri, {
  serverApi: {
    version: ServerApiVersion.v1,
    strict: true,
    deprecationErrors: true,
  }
});

let petsCollection; // will store collection reference

async function run() {
  try {
    // await client.connect();
    console.log("Connected to MongoDB");

    const database = client.db("pets-db");
    petsCollection = database.collection("pets");
    orderCollection = database.collection("orders");

  } catch (error) {
    console.error(error);
  }
}

run();

// ------------------ ROUTES ------------------

app.get('/', (req, res) => {
  res.send('Hello')
})

app.get('/orders', async (req, res) => {
  const userEmail = req.query.email;
  if (!userEmail) {
    return res.status(400).send({ error: true, message: 'Email query parameter is required' });
  }
  try {
    const result = await orderCollection.find({ email: userEmail }).toArray();
    res.send(result);
  } catch (err) {
    res.status(500).send({ error: true, message: err.message });
  } 
})


app.post('/orders', async (req, res) => {
  try {
    const order = req.body;
    const result = await orderCollection.insertOne(order);
    res.send(result);
  } catch (err) {
    res.status(500).send({ error: true, message: err.message });
  } 
})


app.get('/pets', async (req, res) => {
  try {
    const result = await petsCollection.find().sort({date: -1}).toArray();
    res.send(result);
  } catch (err) {
    res.status(500).send({ error: true, message: err.message });
  }
})

app.get('/mylistings', async (req, res) => {
  const userEmail = req.query.email;
  if (!userEmail) {
    return res.status(400).send({ error: true, message: 'Email query parameter is required' });
  }
  try {
    const result = await petsCollection.find({ email: userEmail }).toArray();
    res.send(result);
  } catch (err) {
    res.status(500).send({ error: true, message: err.message });
  }
})




app.post('/pets', async (req, res) => {
  try {
    const pet = req.body;
    const result = await petsCollection.insertOne(pet);
    res.send(result);
  } catch (err) {
    res.status(500).send({ error: true, message: err.message });
  }
})




app.get('/pets/:id', async (req, res) => {
  try {
    const id = req.params.id;
    const result = await petsCollection.findOne({ _id: new ObjectId(id) });
    res.send(result);
  } catch (err) {
    res.status(500).send({ error: true, message: err.message });
  }
})

app.get('/pets/category/:category', async (req, res) => {
  try {
    const category = req.params.category;
    const result = await petsCollection.find({ category: category }).sort({date: -1}).toArray();
    res.send(result);
  } catch (err) {
    res.status(500).send({ error: true, message: err.message });
  }
})


app.get('/letest-pets', async (req, res) => {
 const result = await petsCollection.find().sort({date: -1}).limit(6).toArray(); 
  res.send(result); 
});

app.delete('/pets/:id', async (req, res) => {
  try {
    const id = req.params.id;
    const result = await petsCollection.deleteOne({ _id: new ObjectId(id) });
    res.send(result);
  } catch (err) {
    res.status(500).send({ error: true, message: err.message });
  }
})

app.put('/pets/:id', async (req, res) => {
  try {
    const id = req.params.id;
    const updatedPet = req.body;
    const result = await petsCollection.updateOne(
      { _id: new ObjectId(id) },
      { $set: updatedPet }
    );
    res.send(result);
  } catch (err) {
    res.status(500).send({ error: true, message: err.message });
  } 
})

// ------------------ SERVER ------------------
app.listen(port, () => {
  console.log(`Server running on port ${port}`)
})
