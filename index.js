require('dotenv').config();

const express = require('express')
const app = express()
const cors = require('cors')
const { MongoClient } = require('mongodb')
const mongoose = require('mongoose');
const bodyParser = require('body-parser');
const { use } = require('react');

app.use(cors())
app.use(express.static('public'))

app.use(bodyParser.json());
app.use(bodyParser.urlencoded({ extended: true }));

app.get('/', (req, res) => {
  res.sendFile(__dirname + '/views/index.html')
});

/*
const client = new MongoClient(process.env.MONGO_URI)
const db = client.db('UserTrackers');
//const urls = db.collection('');

const client = MongoClient.connect(process.env.MONGO_URI, {useNewUrlParser: true, useUnifiedTopology: true })
.then(() => { console.log('MongoDB connected.... ') })
.catch(err => console.log(err))


*/
 mongoose.connect(process.env.MONGO_URI,)
  .then(() => console.log('MongoDB connected...'))
  .catch(err => console.log(err));  


const exerciseSchema = new mongoose.Schema({
  //userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  description: { type: String, required: true },
  duration: { type: Number, required: true },
  date: { type: Date, default: Date.now }
});


const userSchema = new mongoose.Schema({
  username : {type: String, required: true },
  logs: [exerciseSchema],
  //count: { type: Number, default: 0 }
})

const ExerciseSession = mongoose.model('ExerciseSession', exerciseSchema);
const User = mongoose.model('User', userSchema);


/*
app.post('/api/users', (req, res) => {
  let userName = new User({username: req.body.username});
  userName.save((error, savedUser) => {
    if (error) {
      return res.status(400).json({ error: 'Error saving user' });
    }
    res.json({
      username: savedUser.username,
      _id: savedUser.id
    });
  }

  )
  
})
*/


app.post('/api/users', async (req, res) => {
  const { username } = req.body;
  try {
    const newUser = new User({ username });
    const savedUser = await newUser.save();
    res.json({
      username: savedUser.username,
      _id: savedUser._id
    });
  } catch (error) {
    res.status(400).json({ error: 'Error saving new user' });
  }
})



  app.get('/api/users', async (req, res) => {
    try {
      const users = await User.find({});
      res.json(users);
      
    } catch (error) {
      res.status(500).json({ error: 'Error fetching users' });
    }

  })

  app.post('/api/users/:_id/exercises', async (req, res) => {
    const { _id } = req.params;
    const { description, duration, date } = req.body;
    console.log(req.body);
    try {
      const userSession = await User.findByIdAndUpdate(_id);
      if (!userSession) {
        return res.status(400).json({ error: 'User not found' });
      }
      const exercise = new ExerciseSession({
        description,
        duration: parseInt(duration, 10),
        date: date ? new Date(date) : new Date()
      });
      userSession.logs.push(exercise)
      await userSession.save();
      res.json({
        _id: userSession._id,
        username: userSession.username,
        description: exercise.description,
        duration: exercise.duration,
        date: exercise.date.toDateString()
      })
  }
    catch (error) {
      res.status(400).json({ error: 'Error adding exercise' });
    }
    
  });
/*
  app.post('/api/users/:_id/exercises', async (req, res) => {
    const { _id } = req.params;
    const { description, duration, date } = req.body;
    try {
      const user = await User.findById(_id);
      if (!user) {
        return res.status(404).json({ error: 'User not found' });
      }
      const exercise = new ExerciseSession({
        description,
        duration: parseInt(duration, 10),
        date: date ? new Date(date) : new Date()
      });
      user.logs.push(exercise);
      await user.save();
      res.json({
        _id: user._id,
        username: user.username,
        description: exercise.description,
        duration: exercise.duration,
        date: exercise.date.toDateString()

      });
    }
    catch (error) {
      res.status(400).json({ error: 'Error adding exercise' });
    }

  })
*/


/*
  app.get('/api/users/:_id/logs', async(req, res) =>{
    let userLog = await User.findById(req.params._id, (err, user) => {
      if (err) {
        return res.status(400).json({ error: 'User not found' });
      }
      if (!user) {
        return res.status(404).json({ error: 'User not found' });
      }
      
      let log = user.logs.map(exercise => ({
        description: exercise.description,
        duration: exercise.duration,
        date: exercise.date.toDateString()
      }));
      
      // Count of exercises
      let count = log.length;

      res.json({
        _id: user._id,
        username: user.username,
        count: count,
        log: log
      });
    })


    
  })
    */
   /*
 app.get('/api/users/:_id/logs', async (req, res) => {
    if (!req.params._id) {
      return res.status(400).json({ error: 'User ID is required' });
    }

    try {
      const user = await User.findById(req.params._id);
      if (!user) {
        return res.status(404).json({ error: 'User not found' });
      }
      const log = user.logs.map(exercise => ({
        description: exercise.description,
        duration: exercise.duration,
        date: exercise.date.toDateString()
      }));
      const count = log.length;
      res.json({
        _id: user._id,
        username: user.username,
        count: count,
        log: log
      });
    } catch (error) {
      res.status(500).json({ error: 'Error fetching user logs' });
    }


  });
    */
    
   app.get('/api/users/:_id/logs', async (req, res) =>{
    const  fromDate = new Date(0)
    const toDate = new Date();
    const limit = parseInt(req.query.limit) || 0;
    const { _id } = req.params;
    try {
      const user = await User.findById(_id);
      if (!user) {
        return res.status(404).json({ error: 'User not found' });
      }
      let log = user.logs.map(exercise => ({
        description: exercise.description,
        duration: exercise.duration,
        date: exercise.date.toDateString()
      }));
      if (req.query.from) {
        fromDate.setTime(new Date(req.query.from).getTime());
        log = log.filter(exercise => new Date(exercise.date) >= fromDate);
      }
      if (req.query.to) {
        toDate.setTime(new Date(req.query.to).getTime());
        log = log.filter(exercise => new Date(exercise.date) <= toDate);
      }
      if (limit > 0) {
        log = log.slice(0, limit);
      }
      const count = log.length;
      res.json({
        _id: user._id,
        username: user.username,
        count: count,
        log: log
      });


    } catch (error) {
      return res.status(500).json({ error: 'Error fetching user logs' });
    }


   })
/*
  app.get('/api/users/:_id/logs', async (req, res) => {
  try {
    const { _id } = req.params;
    let { from, to, limit } = req.query;

    // Convert query params to proper types
    const fromDate = from ? new Date(from) : new Date(0);     // default earliest date
    const toDate = to ? new Date(to) : new Date();             // default now
    limit = parseInt(limit) || 0;                              // default no limit

    // 1. Find user
    const user = await User.findById(_id);
    if (!user) {
      return res.status(404).json({ error: 'User not found' });
    }

    // 2. Filter logs BEFORE converting date to string
    let log = user.logs.filter(exercise => {
      const exerciseDate = new Date(exercise.date);
      return exerciseDate >= fromDate && exerciseDate <= toDate;
    });

    // 3. Apply limit if needed
    if (limit > 0) {
      log = log.slice(0, limit);
    }

    // 4. Convert dates to readable strings for the final output
    log = log.map(exercise => ({
      description: exercise.description,
      duration: exercise.duration,
      date: new Date(exercise.date).toDateString()
    }));

    // 5. Send response
    res.json({
      _id: user._id,
      username: user.username,
      count: log.length,
      log
    });

  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Error fetching user logs' });
  }
});

*/

const listener = app.listen(process.env.PORT || 3000, () => {
  console.log('Your app is listening on port ' + listener.address().port)
})
