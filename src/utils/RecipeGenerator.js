// src/utils/RecipeGenerator.js
class RecipeGenerator {
  static generateReceipt(orderData) {
    const lines = [];
    const width = 32; // 58mm thermal paper width

    // Header - Bilingual
    lines.push("=".repeat(width));
    lines.push(this.centerText("📋 အော်ဒါလက်ခံပြေစာ", width));
    lines.push(this.centerText("ORDER RECEIPT", width));
    lines.push("=".repeat(width));
    lines.push("");

    // Date and Time
    const now = new Date();
    const dateStr = now.toLocaleDateString('my-MM');
    const timeStr = now.toLocaleTimeString('my-MM', { hour: '2-digit', minute: '2-digit' });
    lines.push(`📅 ${dateStr}  🕐 ${timeStr}`);
    lines.push("");

    // Customer Information
    lines.push("─".repeat(width));
    lines.push("👤 ဖောက်သည်အချက်အလက်");
    lines.push("─".repeat(width));
    
    lines.push(`   အမည် : ${orderData.name || "N/A"}`);
    lines.push(`   ဖုန်း : ${orderData.phone || "N/A"}`);
    lines.push(`   မြို့ : ${orderData.city || "N/A"}`);
    lines.push(`   လိပ်စာ : ${orderData.address || "N/A"}`);
    lines.push("");

    // Order Items
    if (orderData.items && orderData.items.length > 0) {
      lines.push("─".repeat(width));
      lines.push("🛍️  ပစ္စည်းများ");
      lines.push("─".repeat(width));
      
      orderData.items.forEach((item, index) => {
        const qty = item.quantity || 1;
        const price = item.price || 0;
        const total = price * qty;
        
        const itemName = item.name.length > 20 ? item.name.substring(0, 20) + '...' : item.name;
        lines.push(`${index + 1}. ${itemName}`);
        lines.push(`   ${item.size}/${item.color}  ${qty}×${price.toLocaleString()} Ks`);
        lines.push(`   စုစု: ${total.toLocaleString()} Ks`);
        lines.push("");
      });
    }

    // Total
    lines.push("=".repeat(width));
    const totalAmount = orderData.total_amount || 0;
    lines.push(this.centerText(`စုစုပေါင်း: ${totalAmount.toLocaleString()} Ks`, width));
    lines.push(this.centerText(`TOTAL: ${totalAmount.toLocaleString()} Ks`, width));
    lines.push("=".repeat(width));

    // Payment Details
    lines.push("");
    lines.push("─".repeat(width));
    lines.push("💳 ငွေပေးချေမှု");
    lines.push("─".repeat(width));
    
    if (orderData.payment_method) {
      const methodMap = {
        'cash': 'ငွေသား / Cash',
        'kpay': 'KPay',
        'wave': 'Wave Pay',
        'banking': 'ဘဏ်လွှဲ / Banking',
      };
      lines.push(`   ${methodMap[orderData.payment_method] || orderData.payment_method}`);
    }
    
    if (orderData.payment_status) {
      const statusMap = {
        'paid': '✅ ပေးပြီး / Paid',
        'unpaid': '❌ မပေးရသေး / Unpaid'
      };
      lines.push(`   ${statusMap[orderData.payment_status] || orderData.payment_status}`);
    }
    
    if (orderData.royal_order_number) {
      lines.push(`   Royal #: ${orderData.royal_order_number}`);
    }
    
    if (orderData.platform) {
      const platformMap = {
        'tiktok': 'TikTok',
        'viber': 'Viber',
        'telegram': 'Telegram',
        'facebook': 'Facebook',
      };
      lines.push(`   Platform: ${platformMap[orderData.platform] || orderData.platform}`);
    }
    lines.push("");

    // Footer
    lines.push("=".repeat(width));
    lines.push(this.centerText("🙏 ကျေးဇူးတင်ပါတယ်!", width));
    lines.push(this.centerText("Thank you!", width));
    lines.push("=".repeat(width));
    lines.push("\n\n\n\n");

    return lines.join("\n");
  }

  static generateMyanmarReceipt(orderData) {
    const lines = [];
    const width = 32;

    lines.push("\n\n");
    lines.push("=".repeat(width));
    lines.push("   အော်ဒါလက်ခံပြေစာ");
    lines.push("=".repeat(width));
    lines.push("");
    
    lines.push(`အမည်: ${orderData.name || "N/A"}`);
    lines.push(`ဖုန်း: ${orderData.phone || "N/A"}`);
    lines.push(`မြို့: ${orderData.city || "N/A"}`);
    lines.push(`လိပ်စာ: ${orderData.address || "N/A"}`);
    lines.push("");
    
    if (orderData.items && orderData.items.length > 0) {
      lines.push("─".repeat(width));
      lines.push("ပစ္စည်းများ");
      lines.push("─".repeat(width));
      
      orderData.items.forEach((item, index) => {
        const qty = item.quantity || 1;
        const price = item.price || 0;
        const total = price * qty;
        
        const itemName = item.name.length > 20 ? item.name.substring(0, 20) + '...' : item.name;
        lines.push(`${index + 1}. ${itemName}`);
        lines.push(`   ${item.size}/${item.color}  ${qty}×${price.toLocaleString()} Ks`);
        lines.push(`   စုစု: ${total.toLocaleString()} Ks`);
        lines.push("");
      });
    }
    
    lines.push("=".repeat(width));
    const totalAmount = orderData.total_amount || 0;
    lines.push(`   စုစုပေါင်း: ${totalAmount.toLocaleString()} Ks`);
    lines.push("=".repeat(width));
    lines.push("");
    
    lines.push("   ကျေးဇူးပြု၍ အော်ဒါမှာယူမှုအတွက်");
    lines.push("   ကျေးဇူးအများကြီးတင်ပါတယ်!");
    lines.push("=".repeat(width));
    lines.push("\n\n\n\n");
    
    return lines.join("\n");
  }

  static centerText(text, width) {
    // Handle Myanmar text for centering
    const cleanText = text.replace(/[^\x00-\x7F]/g, "");
    const asciiLength = cleanText.length;
    const myanmarChars = text.length - asciiLength;
    const effectiveLength = asciiLength + (myanmarChars * 1.5);

    const padding = Math.max(0, width - effectiveLength);
    const leftPad = Math.floor(padding / 2);
    const rightPad = padding - leftPad;
    return " ".repeat(leftPad) + text + " ".repeat(rightPad);
  }

  static formatPrice(amount) {
    return `${amount.toLocaleString()} Ks`;
  }
}

export default RecipeGenerator;