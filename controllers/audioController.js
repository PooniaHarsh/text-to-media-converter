const fs = require('fs');
const path = require('path');
const { HfInference } = require("@huggingface/inference");

const hf = new HfInference(process.env.HUGGINGFACE_API_KEY);

// Text to Audio using Hugging Face
exports.textToAudio = async (req, res) => {
  try {
    const { text, voice = 'en-US', rate = 1 } = req.body;

    if (!text) {
      return res.status(400).json({ error: 'Text is required' });
    }

    if (!process.env.HUGGINGFACE_API_KEY) {
      return res.status(400).json({ 
        error: 'Hugging Face API key not configured',
        message: 'Please set HUGGINGFACE_API_KEY environment variable',
        hint: 'Get free API key from https://huggingface.co/settings/tokens'
      });
    }

    console.log('Converting text to audio using Hugging Face...');
    
    try {
      // Use Hugging Face text-to-speech model
      const audioBuffer = await hf.textToSpeech({
        model: 'espnet/kan_male_fgl',
        inputs: text,
      });

      const audioFileName = `audio-${Date.now()}.wav`;
      const audioPath = path.join(__dirname, '../uploads', audioFileName);

      // Save audio file
      const buffer = Buffer.from(audioBuffer);
      fs.writeFileSync(audioPath, buffer);

      res.json({
        success: true,
        message: 'Audio created successfully using Hugging Face',
        fileName: audioFileName,
        downloadUrl: `/uploads/${audioFileName}`
      });
    } catch (hfError) {
      console.error('Hugging Face API error:', hfError.message);
      res.status(500).json({ 
        error: 'Hugging Face conversion failed', 
        message: hfError.message,
        hint: 'Make sure your HUGGINGFACE_API_KEY is valid and has access to the model'
      });
    }

  } catch (error) {
    console.error('Text to audio error:', error);
    res.status(500).json({ error: error.message });
  }
};

// Download audio file
exports.downloadAudio = (req, res) => {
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
