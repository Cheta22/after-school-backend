const express = require('express')
const cors = require('cors')

const app = express()
const PORT = process.env.PORT || 3000




require('dotenv').config()
const { MongoClient } = require('mongodb')

let lessonsCollection
let ordersCollection
let teachersCollection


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


app.get('/teachers', async (req, res) => {
    try {
        const teachers = await teachersCollection.find({}).toArray()

        const teachersWithLessons = await Promise.all(
            teachers.map(async (teacher) => {
                const lessons = await lessonsCollection.find({
                    teacherId: teacher.id
                }).toArray()

                return {
                    ...teacher,
                    lessons: lessons
                }
            })
        )

        res.json(teachersWithLessons)

    } catch (error) {
        console.error('Error retrieving teachers:', error)

        res.status(500).json({
            message: 'Error retrieving teachers',
            error: error.message
        })
    }
})



app.get('/search', async (req, res) => {
    try {
        const searchTerm = req.query.q

        if (!searchTerm || !searchTerm.trim()) {
            return res.status(400).json({
                message: 'Please enter a search term'
            })
        }

        const escapedSearch = searchTerm.trim().replace(/[.*+?^${}()|[\]\\]/g, '\\$&')

        
const lessons = await lessonsCollection.find({
    $expr: {
        $regexMatch: {
            input: {
  $concat: [
    { $toString: '$id' },
    ' ',
    '$subject',
    ' ',
    '$location',
    ' ',
    { $toString: '$price' },
    ' ',
    { $toString: '$spaces' },
    ' ',
    { $toString: '$teacherId' }
  ]
},
            regex: escapedSearch,
            options: 'i'
        }
    }
}).toArray()


        res.json(lessons)

    } catch (error) {
        console.error('Error searching lessons:', error)

        res.status(500).json({
            message: 'Error searching lessons',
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


app.get('/enrolment/:lessonid', async (req, res) => {
    try {
        const lessonId = Number(req.params.lessonid)

        const orders = await ordersCollection.find({
            'lessons.id': lessonId
        }).toArray()

        let enrolled = 0

        orders.forEach(order => {
            order.lessons.forEach(lesson => {
                if (lesson.id === lessonId) {
                    enrolled++
                }
            })
        })

        res.json({
            lessonId: lessonId,
            enrolled: enrolled
        })

    } catch (error) {
        console.error('Error retrieving enrolment:', error)

        res.status(500).json({
            message: 'Error retrieving enrolment',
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
    teachersCollection = db.collection('teachers')


const teachers = [
  { id: 1, firstName: 'Zia', lastName: 'Hammond' },
  { id: 2, firstName: 'Priscilla', lastName: 'Ramsey' },
  { id: 3, firstName: 'David', lastName: 'Schneider' },
  { id: 4, firstName: 'Emily', lastName: 'Hunt' },
  { id: 5, firstName: 'Michael', lastName: 'Jackson' }
]

const teachersCount = await teachersCollection.countDocuments()

if (teachersCount === 0) {
  await teachersCollection.insertMany(teachers)
  console.log('Inserted teachers into MongoDB Atlas.')
}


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


// Assign teachers to existing lessons

await lessonsCollection.updateMany(
  { id: { $in: [1001, 1003] } },
  { $set: { teacherId: 1 } }
)

await lessonsCollection.updateMany(
  { id: { $in: [1002, 1009] } },
  { $set: { teacherId: 2 } }
)

await lessonsCollection.updateMany(
  { id: { $in: [1004, 1005] } },
  { $set: { teacherId: 3 } }
)

await lessonsCollection.updateMany(
  { id: { $in: [1006, 1010] } },
  { $set: { teacherId: 4 } }
)

await lessonsCollection.updateMany(
  { id: { $in: [1007, 1008] } },
  { $set: { teacherId: 5 } }
)

console.log('Teachers assigned to lessons.')

}

startServer()