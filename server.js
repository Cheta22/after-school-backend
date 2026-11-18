const express = require('express')
const cors = require('cors')

const app = express()
const PORT = 3000




require('dotenv').config()
const { MongoClient } = require('mongodb')

let lessonsCollection
let ordersCollection


app.use(express.json())
app.use(cors())

app.use('/images', express.static('public/images'))

app.use("/images", (req,res) => {
  res.status(404).json({
    message: "Image not found"
  })
})

app.use((req, res, next) => {
  console.log(`${req.method} ${req.url}`)
  next()
})



app.get('/', (req, res) => {
  res.send('After School Backend is running!')
})

app.get('/lessons', async (req, res) => {
  try {
    const lessons = await lessonsCollection.find({}).toArray()
    console.log(lessons)
    res.json(lessons)
  } catch (error) {
    console.error('Error retrieving lessons:', error)
    res.status(500).json({
        message: 'Internal server error',
        error: error.message
    })
}
})

app.put('/lessons/:id', async (req, res) => {
    try {
        const lessonId = Number(req.params.id)
        const { attribute, value } = req.body

        const allowedAttributes = [
       'subject',
       'location',
       'price',
       'spaces'
     ]

if (!allowedAttributes.includes(attribute)) {
    return res.status(400).json({
        message: 'Invalid lesson attribute'
    })
}

        const result = await lessonsCollection.updateOne(
            { id: lessonId },
            { $set: { [attribute]: value } }
        )

        if (result.matchedCount === 0) {
            return res.status(404).json({
                message: 'Lesson not found'
            })
        }

        const updatedLesson = await lessonsCollection.findOne({
            id: lessonId
        })

        res.json({
            message: 'Lesson updated successfully',
            lesson: updatedLesson
        })

    } catch (error) {
        console.error('Error updating lesson:', error)

        res.status(500).json({
            message: 'Error updating lesson',
            error: error.message
        })
    }
})

app.post('/orders', async (req, res) => {
    try {
        const order = req.body

        const result = await ordersCollection.insertOne(order)

        res.status(201).json({
            message: 'Order saved successfully!',
            orderId: result.insertedId,
            order: order
        })

    } catch (error) {
        console.error('Error saving order:', error)

        res.status(500).json({
            message: 'Error saving order',
            error: error.message
        })
    }
})


async function startServer() {
  try {
    const client = new MongoClient(process.env.MONGODB_URI)

    await client.connect()

    const db = client.db('after_school')

    lessonsCollection = db.collection('lessons')
    ordersCollection = db.collection('orders')

    const lessonsCount = await lessonsCollection.countDocuments()
    if (lessonsCount === 0) {
      await lessonsCollection.insertMany(lessons)
      console.log('Inserted initial lessons data into MongoDB Atlas.')
    }

    console.log('Connected to MongoDB Atlas!')

    app.listen(PORT, () => {
      console.log(`Server running on port ${PORT}`)
    })
  } catch (error) {
    console.error('MongoDB connection failed:', error.message)
  }
}

startServer()