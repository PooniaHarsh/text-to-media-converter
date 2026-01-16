const fs = require('fs');
const path = require('path');
const { HfInference } = require("@huggingface/inference");

const hf = new HfInference(process.env.HUGGINGFACE_API_KEY);

// Text to Video conversion using Hugging Face
exports.textToVideo = async (req, res) => {
  try {
    const { text, duration = 10, backgroundColor = '#ffffff', textColor = '#000000' } = req.body;

    if (!text) {
      return res.status(400).json({ error: 'Text is required' });
    }

    if (!process.env.HUGGINGFACE_API_KEY) {
      return res.status(400).json({ 
        error: 'Hugging Face API key not configured',
        message: 'Please set HUGGINGFACE_API_KEY environment variable'
      });
    }

    console.log('Generating video frames using Hugging Face...');

    try {
      // Generate an image using Hugging Face with the text as prompt
      const imageBlob = await hf.textToImage({
        model: 'stabilityai/stable-diffusion-2',
        inputs: text,
      });

      // Save frame as image
      const frameFileName = `frame-${Date.now()}.png`;
      const framePath = path.join(__dirname, '../uploads', frameFileName);
      
      const buffer = Buffer.from(await imageBlob.arrayBuffer());
      fs.writeFileSync(framePath, buffer);

      const videoFileName = `video-${Date.now()}.mp4`;
      
      res.json({
        success: true,
        message: 'Video frame generated successfully using Hugging Face',
        fileName: videoFileName,
        downloadUrl: `/uploads/${videoFileName}`,
        frameFile: frameFileName,
        note: 'Frame generated. To create actual video, integrate with FFmpeg'
      });
    } catch (hfError) {
      console.error('Hugging Face API error:', hfError.message);
      res.status(500).json({ 
        error: 'Hugging Face image generation failed', 
        message: hfError.message 
      });
    }

  } catch (error) {
    console.error('Text to video error:', error);
    res.status(500).json({ error: error.message });
  }
};

// Download video file
exports.downloadVideo = (req, res) => {
  try {
    const { fileName } = req.params;
    const filePath = path.join(__dirname, '../uploads', fileName);

    if (fs.existsSync(filePath)) {
      res.download(filePath);
    } else {
      res.status(404).json({ error: 'File not found' });
    }
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};
