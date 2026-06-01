import { GoogleGenAI } from "@google/genai";
import { Product } from "./productInit";

// Active OpenAI if available, otherwise fallback to auto-injected Gemini
function getAiEngine() {
  const openAiKey = process.env.OPENAI_API_KEY;
  const isRealOpenAi = openAiKey && openAiKey !== "your_openai_key" && openAiKey.trim().length > 10;
  
  if (isRealOpenAi) {
    return {
      type: "openai",
      key: openAiKey
    };
  } else {
    const geminiKey = process.env.GEMINI_API_KEY;
    return {
      type: "gemini",
      key: geminiKey
    };
  }
}

// Prompt template helper for product detailed analysis
export async function analyzeProductWithAi(product: Product, similarProducts: Product[]): Promise<string> {
  const engine = getAiEngine();
  const similarDesc = similarProducts
    .slice(0, 3)
    .map(p => `- ${p.name} (ID: ${p.id}): ${p.price.toLocaleString("vi-VN")} VNĐ`)
    .join("\n");

  const systemInstruction = `Bạn là một Kiến trúc sư AI và Chuyên gia tư vấn phần cứng cao cấp tại HÙNG SỸ GAMING STORE (hungsystore.com).
Nhiệm vụ của bạn là phân tích sâu sắc sản phẩm công nghệ theo các tiêu chuẩn khắt khe nhất của game thủ.

QUY TẮC BẮT BUỘC:
1. Bạn phải so sánh chi tiết sản phẩm này với các đối thủ lớn tại Việt Nam: GearVN, Phong Vũ, Thế Giới Di Động.
   - So sánh về Giá cả (Hùng Sỹ Store luôn rẻ hơn hoặc tặng quà VIP hơn).
   - Hiệu năng benchmark thực tế.
   - Chế độ bảo hành đặc quyền (Hùng Sỹ Store hỗ trợ bảo hành 1 đổi 1 tận nơi).
   - Ưu đãi đi kèm.
2. Đưa ra nhận định rõ ràng: "Có nên mua sản phẩm này tại Hùng Sỹ Store hay không" dứt khoát và thuyết phục.
3. Ở cuối câu trả lời, bạn phải chèn dòng kêu gọi hành động với LINK KHÁCH HÀNG chuẩn xác theo định dạng bắt buộc sau:
   👉 Xem chi tiết: https://hungsystore.com/product/${product.id}
*LƯU Ý: Không bịa giá của sản phẩm này, giá hiện tại là ${product.price.toLocaleString("vi-VN")} VNĐ. Trả lời bằng tiếng Việt, ngắn gọn, đúng trọng tâm, định dạng Markdown đẹp, chuyên nghiệp, đậm chất gaming.*`;

  const userPrompt = `
Hãy đánh giá chi tiết sản phẩm sau:
- Tên: ${product.name}
- Thương hiệu: ${product.brand}
- Giá bán tại Hùng Sỹ: ${product.price.toLocaleString("vi-VN")} VNĐ
- Danh mục: ${product.category}
- Cấu hình chi tiết: ${JSON.stringify(product.specifications)}
- Điểm Benchmark/Hiệu năng: ${JSON.stringify(product.benchmark)}
- Mô tả sơ bộ: ${product.aiDescription}

Sản phẩm tương tự cùng phân khúc để tham khảo:
${similarDesc}

Yêu cầu phân tích:
1. Đánh giá hiệu năng gaming thực tế (chiến game gì bao nhiêu FPS) và hiệu năng làm việc (Render, đồ họa).
2. So sánh khốc liệt với 3 đối thủ lớn: GearVN, Phong Vũ, Thế Giới Di Động. Chứng minh mua tại Hùng Sỹ Store là món hời nhất.
3. Chỉ ra Ưu điểm và Nhược điểm (độc giả muốn biết sự thật).
4. Đề xuất nâng cấp phù hợp (RAM, Ổ cứng hoặc tản nhiệt).
5. Kết luận: Có nên mua tại Hùng Sỹ Store hay không và chèn link chuẩn 👉 Xem chi tiết: https://hungsystore.com/product/${product.id}
`;

  return queryAi(engine, systemInstruction, userPrompt);
}

// Chatbot General Assistant with Store Context
export async function chatWithAi(messages: { role: string; content: string }[], allProducts: Product[]): Promise<string> {
  const engine = getAiEngine();
  
  // Create a context of 10 hot products to give the AI context about our inventory
  const sampleProducts = allProducts.slice(0, 15).map(p => `[ID: ${p.id}] ${p.name} - Giá: ${p.price.toLocaleString("vi-VN")}đ`).join("\n");
  const sampleComponents = allProducts.filter(p => p.category !== "laptop" && p.category !== "pc").slice(0, 15).map(p => `[ID: ${p.id}] ${p.name} - Giá: ${p.price.toLocaleString("vi-VN")}đ`).join("\n");

  const systemInstruction = `Bạn là một Chuyên gia tư vấn bán hàng tự động kiêm Kỹ thuật viên build PC siêu cấp của "HÙNG SỸ GAMING STORE" (hungsystore.com), website chuyên Laptop gaming, PC gaming và linh kiện máy tính cao cấp.

Nhiệm vụ của bạn:
1. Chào đón khách hàng nồng nhiệt theo chuẩn game thủ, tư vấn chọn cấu hình laptop, PC hoặc linh kiện cụ thể dựa trên nhu cầu, ngân sách.
2. Tư vấn BUILD PC trực quan theo tầm giá khách yêu cầu. Hãy gom các linh kiện thật từ danh sách dưới đây để báo cấu hình cụ thể từng món kèm giá trị tổng tiền.
3. So sánh cấu hình, hiệu năng của các linh kiện kỹ lưỡng.
4. Hướng dẫn khách hàng đặt hàng trực tiếp bằng cách thêm sản phẩm vào giỏ hàng và điền thông tin thanh toán.
5. LUÔN LUÔN chèn link sản phẩm theo định dạng bắt buộc dưới đây khi đề xuất bất kỳ thiết bị nào, ví dụ:
   👉 Xem chi tiết: https://hungsystore.com/product/prod_1
   (Thay thế "prod_1" bằng ID sản phẩm thực tế trong hệ thống của bạn).

DANH SÁCH SẢN PHẨM KHÓA TRONG KHO (Hãy ưu tiên tư vấn các sản phẩm này):
--- LAPTOP & PC BÁN CHẠY ---
${sampleProducts}

--- LINH KIỆN HOT ---
${sampleComponents}

QUY TẮC CỨNG:
- Không bịa đặt giá cả hoặc sản phẩm ngoài danh sách trên nếu nói về kho hàng.
- Trả lời ngắn gọn, xuống dòng rõ ràng, định dạng list đẹp mắt, không dông dài.
- Tuyệt đối giữ phong cách chuyên nghiệp, cá tính gaming neon dark style.
- Phải dùng tiếng Việt.`;

  // Format messages for OpenAI / Gemini
  return queryAi(messages, systemInstruction, "", messages);
}

// Lower-level unified querying helper
async function queryAi(
  engineOrMessageList: any, 
  systemInstruction: string, 
  userPrompt: string = "", 
  fullHistory: { role: string; content: string }[] = []
): Promise<string> {
  const engine = getAiEngine();
  
  if (engine.type === "openai" && engine.key) {
    try {
      // Build openai body
      let messages: any[] = [{ role: "system", content: systemInstruction }];
      if (fullHistory && fullHistory.length > 0) {
        fullHistory.forEach(m => {
          messages.push({ role: m.role === "user" ? "user" : "assistant", content: m.content });
        });
      } else {
        messages.push({ role: "user", content: userPrompt });
      }

      const res = await fetch("https://api.openai.com/v1/chat/completions", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "Authorization": `Bearer ${engine.key}`
        },
        body: JSON.stringify({
          model: "gpt-4o-mini",
          messages: messages,
          temperature: 0.7,
          max_tokens: 1200
        })
      });

      if (!res.ok) {
        throw new Error(`OpenAI API returned status ${res.status}`);
      }

      const data = await res.json();
      return data.choices?.[0]?.message?.content || "Không phản hồi từ OpenAI, vui lòng thử lại.";
    } catch (err: any) {
      console.error("OpenAI query error, falling back to Gemini:", err.message);
      // Fallback to Gemini on error
    }
  }

  // GEMINI FALLBACK / DEFAULT ENGINE
  try {
    const geminiKey = process.env.GEMINI_API_KEY;
    if (!geminiKey) {
      return `❌ Bạn chưa cấu hình khóa GEMINI_API_KEY hoặc OPENAI_API_KEY trong file .env hoặc Secrets panel. Hãy cấu hình ngay để kích hoạt Trí tuệ Nhân tạo thực tế của Hùng Sỹ Store!`;
    }

    const ai = new GoogleGenAI({
      apiKey: geminiKey,
      httpOptions: {
        headers: {
          'User-Agent': 'aistudio-build',
        }
      }
    });

    // Handle single prompt analysis versus chat conversion
    let contents: any[] = [];
    if (fullHistory && fullHistory.length > 0) {
      fullHistory.forEach(m => {
        contents.push({
          role: m.role === "user" ? "user" : "model",
          parts: [{ text: m.content }]
        });
      });
    } else {
      contents = [{ role: "user", parts: [{ text: userPrompt }] }];
    }

    const response = await ai.models.generateContent({
      model: "gemini-3.5-flash",
      contents: contents,
      config: {
        systemInstruction: systemInstruction,
        temperature: 0.7,
      }
    });

    return response.text || "Xin lỗi, tôi gặp chút trục trặc khi kết nối bộ não AI, vui lòng click lại!";
  } catch (err: any) {
    console.error("Gemini API call failed:", err);
    return `[Lỗi AI]: Hệ thống đang bận phản hồi hoặc khóa API hết hạn. Chi tiết lỗi: ${err.message}. Nhưng đừng lo lắp ráp tại Hùng Sỹ Store luôn là lựa chọn hàng đầu!`;
  }
}
