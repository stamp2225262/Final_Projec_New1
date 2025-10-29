// ==================== Import Libraries ====================
import express from "express";
// Express = Framework สร้าง Web Server

import cors from "cors";
// CORS = อนุญาตให้ Frontend เรียก API ข้าม domain

import admin from "firebase-admin";
// Firebase Admin SDK = เชื่อมต่อ Firebase จาก Server

import serviceAccount from "./firebase/project-final-cb8e4-firebase-adminsdk-fbsvc-5375f294fd.json" with { type: "json" };
// Service Account = ไฟล์ private key สำหรับยืนยันตัวตน

// ==================== Initialize Firebase ====================
admin.initializeApp({
  credential: admin.credential.cert(serviceAccount),
  // ยืนยันตัวตนกับ Firebase ด้วย service account
});

const db = admin.firestore();
// สร้าง instance ของ Firestore (Database แบบ NoSQL)

// ==================== Setup Express ====================
const app = express();
// สร้าง Express application

const port = 3001;
// กำหนด port ที่ server จะรัน

// ==================== Middleware ====================
app.use(cors());
// เปิดใช้งาน CORS = ให้ Frontend เรียก API ได้

app.use(express.json());
// แปลง request body จาก JSON string เป็น JavaScript Object

// ==================== Database Collection ====================
const itemsCollection = db.collection("items");
// เลือก collection "items" จาก Firestore

// ==================== API Routes ====================

// ========== GET: ดึงข้อมูลทั้งหมด ==========
app.get("/api/items", async (req, res) => {
  // req = ข้อมูลที่ส่งมา, res = ข้อมูลที่ตอบกลับ
  
  try {
    const snapshot = await itemsCollection.get();
    // ดึงข้อมูลทั้งหมดจาก collection
    
    const items = snapshot.docs.map((doc) => ({ 
      id: doc.id,        // ID ของ document
      ...doc.data()      // ข้อมูลใน document (itemName, itemType, ฯลฯ)
    }));
    // แปลง snapshot เป็น array ของ objects
    
    res.json(items);
    // ส่งข้อมูลกลับเป็น JSON
    
  } catch (err) {
    res.status(500).json({ error: err.message });
    // status 500 = Internal Server Error
  }
});

// ========== POST: เพิ่มข้อมูลใหม่ ==========
app.post("/api/items", async (req, res) => {
  try {
    const data = req.body;
    // ดึงข้อมูลจาก request body
    
    // ========== Validation ==========
    if (!data.itemName || !data.itemType || data.itemPrice === undefined || data.itemAvailable === undefined) {
      return res.status(400).json({ error: "Missing required fields" });
      // status 400 = Bad Request (ข้อมูลไม่ครบ)
    }
    
    const docRef = await itemsCollection.add(data);
    // เพิ่มข้อมูลลง Firestore (auto-generate ID)
    
    res.status(201).json({ id: docRef.id, ...data });
    // status 201 = Created (สร้างสำเร็จ)
    
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// ========== PUT: แก้ไขข้อมูล ==========
app.put("/api/items/:id", async (req, res) => {
  // :id = URL parameter (ค่าที่เปลี่ยนได้)
  
  try {
    const id = req.params.id;
    // ดึง ID จาก URL (เช่น /api/items/abc123 → id = "abc123")
    
    const data = req.body;
    // ดึงข้อมูลใหม่จาก request body
    
    await itemsCollection.doc(id).update(data);
    // อัพเดทข้อมูลใน Firestore
    
    res.json({ id, ...data });
    // ส่งข้อมูลที่อัพเดทกลับไป
    
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// ========== DELETE: ลบข้อมูล ==========
app.delete("/api/items/:id", async (req, res) => {
  try {
    const id = req.params.id;
    // ดึง ID จาก URL
    
    await itemsCollection.doc(id).delete();
    // ลบ document ออกจาก Firestore
    
    res.json({ message: "Deleted successfully", id });
    // ส่งข้อความยืนยันการลบ
    
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// ==================== Start Server ====================
app.listen(port, () => console.log(`🚀 Server running on http://localhost:${port}`));
// เริ่มต้น server ที่ port 3001