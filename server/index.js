/**
 * PetTraining Backend Server
 * AI智能宠物训练平台 - 后端服务
 */

const express = require('express');
const http = require('http');
const socketio = require('socket.io');
const cors = require('cors');
const path = require('path');

const app = express();
const server = http.createServer(app);
const io = socketio(server);

app.use(cors());
app.use(express.json());
app.use(express.static(path.join(__dirname, '../')));

// Data stores
const users = new Map();
const pets = new Map();
const courses = new Map();
const progress = new Map();
const achievements = new Map();
const tasks = new Map();

// Sample courses
const sampleCourses = [
    {
        id: 'course-001',
        title: '基础服从训练',
        subtitle: '坐下、趴下、等待',
        category: 'basic',
        icon: '🦮',
        totalLessons: 20,
        completedLessons: 12,
        progress: 60,
        color: 'blue',
        skills: ['坐下', '趴下', '等待', '过来']
    },
    {
        id: 'course-002',
        title: '握手技能训练',
        subtitle: '建立亲密互动',
        category: 'skill',
        icon: '🐕‍🦺',
        totalLessons: 20,
        completedLessons: 5,
        progress: 25,
        color: 'green',
        skills: ['握手', '击掌', '抱抱']
    },
    {
        id: 'course-003',
        title: '行为矫正',
        subtitle: '纠正不良习惯',
        category: 'behavior',
        icon: '🦝',
        totalLessons: 15,
        completedLessons: 0,
        progress: 0,
        color: 'purple',
        skills: ['不扑人', '不吠叫', '不咬物']
    },
    {
        id: 'course-004',
        title: '趣味游戏',
        subtitle: '互动与益智游戏',
        category: 'fun',
        icon: '🎾',
        totalLessons: 10,
        completedLessons: 8,
        progress: 80,
        color: 'pink',
        skills: ['捡球', '拔河', '解谜']
    }
];

const sampleAchievements = [
    { id: 'ach-001', name: '初学者', icon: '🏆', description: '完成第一个课程', unlocked: true },
    { id: 'ach-002', name: '连续7天', icon: '⭐', description: '坚持一周训练', unlocked: true },
    { id: 'ach-003', name: '技能达人', icon: '🎯', description: '掌握5项技能', unlocked: true },
    { id: 'ach-004', name: '大师', icon: '🔒', description: '完成全部课程', unlocked: false }
];

const sampleTasks = [
    { id: 'task-001', title: '晨间散步训练 15分钟', completed: true, points: 20 },
    { id: 'task-002', title: '坐下命令复习 10次', completed: true, points: 15 },
    { id: 'task-003', title: '等待命令学习 5分钟', completed: true, points: 25 },
    { id: 'task-004', title: '趴下命令训练 10分钟', completed: false, points: 20 },
    { id: 'task-005', title: '晚间游戏时间 20分钟', completed: false, points: 30 }
];

const sampleUserStats = {
    userId: 'user-001',
    petName: 'Max',
    level: '金牌训宠师',
    totalDays: 42,
    completedCourses: 156,
    successRate: 98,
    streak: 7,
    points: 2340,
    rank: 2
};

sampleCourses.forEach(c => courses.set(c.id, c));
sampleAchievements.forEach(a => achievements.set(a.id, a));
sampleTasks.forEach(t => tasks.set(t.id, t));

// API Routes
app.get('/api/health', (req, res) => {
    res.json({ status: 'ok', timestamp: new Date().toISOString() });
});

app.get('/api/courses', (req, res) => {
    const allCourses = Array.from(courses.values());
    res.json({ success: true, data: allCourses });
});

app.get('/api/courses/:id', (req, res) => {
    const course = courses.get(req.params.id);
    if (!course) {
        return res.status(404).json({ success: false, message: 'Course not found' });
    }
    res.json({ success: true, data: course });
});

app.get('/api/tasks', (req, res) => {
    const allTasks = Array.from(tasks.values());
    res.json({ success: true, data: allTasks });
});

app.post('/api/tasks/:id/complete', (req, res) => {
    const task = tasks.get(req.params.id);
    if (task) {
        task.completed = true;
        tasks.set(task.id, task);
        res.json({ success: true, task });
    } else {
        res.status(404).json({ success: false, message: 'Task not found' });
    }
});

app.get('/api/achievements', (req, res) => {
    const allAchievements = Array.from(achievements.values());
    res.json({ success: true, data: allAchievements });
});

app.get('/api/stats', (req, res) => {
    res.json({ success: true, data: sampleUserStats });
});

app.get('/api/leaderboard', (req, res) => {
    const leaderboard = [
        { rank: 1, name: '宠物达人小李', points: 2580, avatar: '🦮' },
        { rank: 2, name: 'Max主人', points: 2340, avatar: '🐕' },
        { rank: 3, name: '训犬师阿华', points: 2120, avatar: '🐕‍🦺' }
    ];
    res.json({ success: true, data: leaderboard });
});

// AI Training Analysis endpoint
app.post('/api/ai/analyze-pose', (req, res) => {
    const { petId, poseData, targetCommand } = req.body;
    
    // Simulated AI pose analysis
    const analysis = {
        petId,
        targetCommand,
        recognized: true,
        currentPose: {
            head: { x: 50, y: 20, angle: 0 },
            body: { angle: 0 },
            legs: ['standing', 'standing']
        },
        matchScore: Math.random() * 30 + 70,
        feedback: {
            status: 'correct',
            message: '姿势正确！',
            points: 10
        },
        corrections: []
    };
    
    res.json({ success: true, data: analysis });
});

// Progress tracking
app.post('/api/progress/update', (req, res) => {
    const { userId, courseId, lessonId, score } = req.body;
    
    const key = `${userId}-${courseId}`;
    let userProgress = progress.get(key) || {
        userId,
        courseId,
        completedLessons: [],
        totalScore: 0
    };
    
    if (!userProgress.completedLessons.includes(lessonId)) {
        userProgress.completedLessons.push(lessonId);
    }
    userProgress.totalScore += score;
    
    progress.set(key, userProgress);
    res.json({ success: true, data: userProgress });
});

// WebSocket handling
io.on('connection', (socket) => {
    console.log('🔌 User connected:', socket.id);
    
    socket.on('joinTraining', (data) => {
        socket.room = data.room;
        socket.join(data.room);
    });
    
    socket.on('poseUpdate', (data) => {
        // Broadcast pose to room
        io.to(socket.room).emit('poseChanged', data);
    });
    
    socket.on('trainingComplete', (data) => {
        socket.emit('trainingResult', {
            success: true,
            points: data.points,
            message: '训练完成！'
        });
    });
    
    socket.on('disconnect', () => {
        console.log('🔌 User disconnected:', socket.id);
    });
});

// Serve frontend
app.get('*', (req, res) => {
    res.sendFile(path.join(__dirname, '../index.html'));
});

const PORT = process.env.PORT || 3003;
server.listen(PORT, () => {
    console.log(`🐕 PetTraining Server running on port ${PORT}`);
});

module.exports = { app, server, io };
