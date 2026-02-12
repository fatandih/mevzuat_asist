
import { GoogleGenAI } from "@google/genai";
import { ProductData, RegulatoryReport, CertificateAnalysis } from "./types";

// Gemini API istemcisi çevresel değişken üzerinden başlatılır.
const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

/**
 * Görüntü verisini Gemini API'sinin beklediği temiz formata getirir.
 * 400 hatasını önlemek için base64 başlığını temizler ve doğru mimeType'ı belirler.
 */
const prepareImagePart = (dataUrl: string) => {
  const parts = dataUrl.split(',');
  const mimeType = parts[0].match(/:(.*?);/)?.[1] || 'image/jpeg';
  const base64Data = parts[1];
  return {
    inlineData: {
      data: base64Data,
      mimeType: mimeType
    }
  };
};

export const analyzeProductImage = async (base64Image: string): Promise<string> => {
  try {
    const imagePart = prepareImagePart(base64Image);
    const response = await ai.models.generateContent({
      model: 'gemini-3-flash-preview',
      contents: {
        parts: [
          imagePart,
          { text: "Bu resimdeki ürünü tanımla. Sadece ürün ismini kısa ve net bir şekilde yaz. Marka adı belirtme, sadece ürünün türünü söyle (Örn: Elektrikli Isıtıcı, Bluetooth Kulaklık vb.)" }
        ]
      }
    });
    return response.text?.trim() || "Tanımlanamayan Ürün";
  } catch (error) {
    console.error("Görüntü analiz hatası:", error);
    return "Analiz yapılamadı";
  }
};

export const verifyCertificate = async (base64Image: string, productData: ProductData): Promise<CertificateAnalysis> => {
  const imagePart = prepareImagePart(base64Image);
  const prompt = `
    Sen bir "Teknik Dosya ve Sertifika Denetçisi"sin. 
    Ekteki sertifika görselini/belgesini analiz et ve şu ürün için geçerliliğini kontrol et: ${productData.name}.
    
    Analiz Kriterleri:
    1. Kuruluş Akreditasyonu: TÜRKAK, IAS, UKAS gibi otoritelerin logosu var mı?
    2. Kapsam Uyumu: Sertifikadaki standartlar ürünün teknik özellikleriyle örtüşüyor mu?
    3. Geçerlilik Süresi: Belge güncel mi?
    
    Yanıtı sadece ve sadece aşağıdaki JSON formatında dön:
    {
      "status": "valid" | "warning" | "invalid",
      "issuer": "Kuruluş adı",
      "isAccredited": true | false,
      "standardsMatch": true | false,
      "foundStandards": ["Standartlar"],
      "expiryDate": "GG.AA.YYYY",
      "summary": "Belge durumu özeti",
      "recommendations": "Uygulama tavsiyesi"
    }
  `;

  try {
    const response = await ai.models.generateContent({
      model: 'gemini-3-pro-preview',
      contents: {
        parts: [imagePart, { text: prompt }]
      },
      config: {
        responseMimeType: "application/json"
      }
    });

    return JSON.parse(response.text || '{}') as CertificateAnalysis;
  } catch (error) {
    console.error("Sertifika doğrulama hatası:", error);
    throw error;
  }
};

export const generateRegulatoryReport = async (data: ProductData): Promise<RegulatoryReport> => {
  const prompt = `
    Ürün Bilgileri:
    - İsim: ${data.name}
    - Enerji: ${data.voltage}
    - Kablosuz: ${data.hasWireless ? 'Var' : 'Yok'}
    - Amaç: ${data.purpose}
    - Ortam: ${data.environment}

    7223 sayılı kanun kapsamında kapsamlı bir mevzuat analizi yap.
    Yanıtı tam olarak şu JSON formatında ver:
    {
      "regulations": "Tabi olduğu yönetmelikler",
      "tests": "Gerekli testler",
      "certification": "Belgelendirme yolu",
      "warnings": "Hayati kanuni uyarılar"
    }
  `;

  try {
    const response = await ai.models.generateContent({
      model: 'gemini-3-pro-preview',
      contents: prompt,
      config: {
        thinkingConfig: { thinkingBudget: 16000 },
        responseMimeType: "application/json",
        tools: [{ googleSearch: {} }]
      },
    });

    const result = JSON.parse(response.text || '{}');
    const groundingChunks = response.candidates?.[0]?.groundingMetadata?.groundingChunks;
    const sources = groundingChunks?.map((chunk: any) => {
      if (chunk.web) return { title: chunk.web.title, uri: chunk.web.uri };
      return null;
    }).filter(Boolean) || [];

    return { ...result, sources } as RegulatoryReport;
  } catch (error) {
    console.error("Rapor oluşturma hatası:", error);
    throw error;
  }
};
