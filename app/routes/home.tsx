// ==================== Import ====================
import { useEffect, useState } from "react";
// useEffect = ทำงานเมื่อ component โหลด
// useState = เก็บข้อมูลและอัพเดท UI

// ==================== Type Definition ====================
type Item = {
  id?: string;              // ID ของไอเท็ม (? = optional)
  itemName: string;         // ชื่อไอเท็ม
  itemType: string;         // ประเภทไอเท็ม
  itemPrice: number;        // ราคา
  itemAvailable: boolean;   // สถานะมีของ
};

// ==================== Component ====================
export default function Home() {
  
  // ==================== State Management ====================
  const [items, setItems] = useState<Item[]>([]);
  // เก็บรายการไอเท็มทั้งหมด
  
  const [form, setForm] = useState<Item>({
    itemName: "",
    itemType: "",
    itemPrice: 0,
    itemAvailable: true,
  });
  // เก็บข้อมูลในฟอร์ม (ที่ user กรอก)
  
  const [editingId, setEditingId] = useState<string | null>(null);
  // เก็บ ID ของไอเท็มที่กำลังแก้ไข (null = ไม่ได้แก้ไข)

  // ==================== Fetch Function ====================
  const fetchItems = async () => {
    // ฟังก์ชันดึงข้อมูลจาก Backend
    
    try {
      const res = await fetch("http://localhost:3001/api/items");
      // ส่ง HTTP GET Request ไปที่ Backend
      
      const data = await res.json();
      // แปลง Response เป็น JSON
      
      setItems(data);
      // เอาข้อมูลมาเก็บใน state
      
    } catch (err) {
      console.error(err);
    }
  };

  // ==================== useEffect ====================
  useEffect(() => {
    fetchItems();
    // เรียก fetchItems เมื่อหน้าเว็บโหลดครั้งแรก
  }, []);
  // [] = run แค่ครั้งเดียวตอนเริ่มต้น

  // ==================== Submit Function ====================
  const handleSubmit = async (e: React.FormEvent) => {
    // ฟังก์ชันที่ทำงานเมื่อกด Submit
    
    e.preventDefault();
    // ป้องกันไม่ให้หน้าเว็บ refresh
    
    try {
      if (editingId) {
        // ========== กรณีแก้ไข ==========
        await fetch(`http://localhost:3001/api/items/${editingId}`, {
          method: "PUT",     // HTTP Method สำหรับ update
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(form), // แปลงข้อมูลเป็น JSON string
        });
      } else {
        // ========== กรณีเพิ่มใหม่ ==========
        await fetch("http://localhost:3001/api/items", {
          method: "POST",    // HTTP Method สำหรับสร้างใหม่
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(form),
        });
      }
      
      // ========== หลังบันทึกสำเร็จ ==========
      setForm({ itemName: "", itemType: "", itemPrice: 0, itemAvailable: true });
      // รีเซ็ตฟอร์ม
      
      setEditingId(null);
      // เคลียร์สถานะการแก้ไข
      
      fetchItems();
      // ดึงข้อมูลใหม่เพื่ออัพเดท UI
      
    } catch (err) {
      console.error(err);
    }
  };

  // ==================== Delete Function ====================
  const handleDelete = async (id: string) => {
    // ฟังก์ชันลบไอเท็ม
    
    try {
      await fetch(`http://localhost:3001/api/items/${id}`, { 
        method: "DELETE"
      });
      // ส่ง DELETE request
      
      fetchItems();
      // รีเฟรชข้อมูล
      
    } catch (err) {
      console.error(err);
    }
  };

  // ==================== Edit Function ====================
  const handleEdit = (item: Item) => {
    // ฟังก์ชันเตรียมข้อมูลสำหรับแก้ไข
    
    setForm(item);
    // นำข้อมูลไอเท็มมาใส่ในฟอร์ม
    
    setEditingId(item.id || null);
    // เก็บ ID เพื่อบอกว่ากำลังแก้ไขไอเท็มนี้
  };

  // ==================== JSX (UI) ====================
  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 via-blue-50 to-purple-50 p-6">
      {/* พื้นหลัง gradient + padding */}
      
      <div className="max-w-7xl mx-auto">
        {/* จำกัดความกว้าง + จัดกลาง */}
        
        {/* ========== Header ========== */}
        <div className="text-center mb-10">
          <h1 className="text-6xl font-extrabold mb-3 bg-gradient-to-r from-blue-600 via-purple-600 to-pink-600 bg-clip-text text-transparent">
            Game Items Admin
          </h1>
          <p className="text-gray-500 text-lg">เครื่องมือจัดการไอเท็มสำหรับแอดมิน</p>
        </div>

        {/* ========== Form Section ========== */}
        <div className="mb-10 p-8 bg-white/80 backdrop-blur-sm shadow-xl rounded-2xl border border-gray-100">
          <h2 className="text-2xl font-bold mb-6 text-gray-700">
            {editingId ? "✏️ Edit Item" : "➕ Add New Item"}
            {/* แสดงหัวข้อตามสถานะ */}
          </h2>
          
          {/* Grid Layout สำหรับ Input */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-4">
            
            {/* ========== Input: Item Name ========== */}
            <input
              type="text"
              placeholder="Item Name"
              value={form.itemName}
              // แสดงค่าจาก state
              
              onChange={(e) => setForm({ ...form, itemName: e.target.value })}
              // เมื่อพิมพ์ ให้อัพเดท state
              // {...form} = เก็บค่าเดิม, itemName: e.target.value = เปลี่ยนแค่ itemName
              
              className="border border-gray-300 rounded-xl px-4 py-3 text-gray-800 placeholder-gray-400 focus:ring-2 focus:ring-purple-400 focus:border-transparent focus:outline-none transition"
              required
            />
            
            {/* ========== Input: Item Type ========== */}
            <input
              type="text"
              placeholder="Item Type"
              value={form.itemType}
              onChange={(e) => setForm({ ...form, itemType: e.target.value })}
              className="border border-gray-300 rounded-xl px-4 py-3 text-gray-800 placeholder-gray-400 focus:ring-2 focus:ring-purple-400 focus:border-transparent focus:outline-none transition"
              required
            />
            
            {/* ========== Input: Item Price ========== */}
            <input
              type="number"
              // รับแค่ตัวเลข
              
              placeholder="Item Price"
              value={form.itemPrice}
              onChange={(e) => setForm({ ...form, itemPrice: Number(e.target.value) })}
              // Number() = แปลง string เป็นตัวเลข
              
              className="border border-gray-300 rounded-xl px-4 py-3 text-gray-800 placeholder-gray-400 focus:ring-2 focus:ring-purple-400 focus:border-transparent focus:outline-none transition"
              required
            />
            
            {/* ========== Checkbox: Available ========== */}
            <label className="flex items-center justify-center space-x-2 border border-gray-300 rounded-xl px-4 py-3 bg-gray-50 cursor-pointer hover:bg-gray-100 transition">
              <input
                type="checkbox"
                checked={form.itemAvailable}
                // สถานะ checked ตาม state
                
                onChange={(e) => setForm({ ...form, itemAvailable: e.target.checked })}
                // e.target.checked = true/false
                
                className="w-5 h-5 accent-green-500 cursor-pointer"
              />
              <span className="font-medium text-gray-700">Available</span>
            </label>
          </div>
          
          {/* ========== Submit Button ========== */}
          <button
            onClick={handleSubmit}
            className={`w-full px-6 py-3 rounded-xl text-white font-semibold shadow-lg transition transform hover:scale-[1.02] active:scale-95 ${
              editingId 
                ? "bg-gradient-to-r from-yellow-500 to-orange-500 hover:from-yellow-600 hover:to-orange-600" 
                : "bg-gradient-to-r from-blue-500 to-purple-500 hover:from-blue-600 hover:to-purple-600"
            }`}
            // สีปุ่มเปลี่ยนตามสถานะ (แก้ไข = เหลือง, เพิ่ม = น้ำเงิน)
          >
            {editingId ? "💾 Update Item" : "✨ Add Item"}
          </button>
        </div>

        {/* ========== Items Grid ========== */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
          {/* Grid Layout สำหรับแสดงการ์ด */}
          
          {items.map((item) => (
            // .map() = วนลูปแสดงทุกไอเท็ม
            
            <div
              key={item.id}
              // key = ต้องไม่ซ้ำ (สำคัญมากสำหรับ React)
              
              className="bg-white/80 backdrop-blur-sm rounded-2xl shadow-lg p-6 flex flex-col justify-between hover:shadow-2xl hover:-translate-y-1 transition-all duration-300 border border-gray-100"
            >
              {/* ========== Card Content ========== */}
              <div>
                <div className="flex items-start justify-between mb-3">
                  <h2 className="text-2xl font-bold text-gray-800 flex-1">{item.itemName}</h2>
                  {/* ชื่อไอเท็ม */}
                  
                  <span className={`px-3 py-1 rounded-full text-xs font-semibold ${
                    item.itemAvailable 
                      ? "bg-green-100 text-green-700"  // มีของ = เขียว
                      : "bg-red-100 text-red-700"      // ไม่มี = แดง
                  }`}>
                    {item.itemAvailable ? "✓ Available" : "✕ Unavailable"}
                  </span>
                  {/* Badge สถานะ */}
                </div>
                
                <div className="space-y-2 mb-4">
                  {/* ========== Type ========== */}
                  <div className="flex items-center text-gray-600">
                    <span className="text-sm font-medium mr-2">Type:</span>
                    <span className="px-3 py-1 bg-purple-100 text-purple-700 rounded-lg text-sm font-medium">
                      {item.itemType}
                    </span>
                  </div>
                  
                  {/* ========== Price ========== */}
                  <div className="flex items-center text-gray-600">
                    <span className="text-sm font-medium mr-2">Price:</span>
                    <span className="text-2xl font-bold text-indigo-600">
                      {item.itemPrice.toLocaleString()}
                      {/* toLocaleString() = เติม comma (1,000) */}
                    </span>
                    <span className="text-gray-500 ml-1">coins</span>
                  </div>
                </div>
              </div>
              
              {/* ========== Action Buttons ========== */}
              <div className="flex space-x-2 mt-4">
                {/* ปุ่ม Edit */}
                <button
                  onClick={() => handleEdit(item)}
                  className="flex-1 bg-gradient-to-r from-yellow-400 to-orange-400 px-4 py-2.5 rounded-xl font-semibold text-white hover:from-yellow-500 hover:to-orange-500 transition transform hover:scale-105 active:scale-95 shadow-md"
                >
                  ✏️ Edit
                </button>
                
                {/* ปุ่ม Delete */}
                <button
                  onClick={() => item.id && handleDelete(item.id)}
                  // item.id && = เช็คว่ามี id ก่อน (ป้องกัน error)
                  
                  className="flex-1 bg-gradient-to-r from-red-500 to-pink-500 text-white px-4 py-2.5 rounded-xl font-semibold hover:from-red-600 hover:to-pink-600 transition transform hover:scale-105 active:scale-95 shadow-md"
                >
                  🗑️ Delete
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}