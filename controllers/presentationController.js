const PptxGenJS = require('pptxgenjs');
const fs = require('fs');
const path = require('path');

// Text to Presentation conversion
exports.textToPresentation = async (req, res) => {
  try {
    const { text, title = 'Generated Presentation', theme = 'default' } = req.body;

    if (!text) {
      return res.status(400).json({ error: 'Text is required' });
    }

    // Create a new presentation
    const prs = new PptxGenJS();
    
    // Set slide layout
    prs.defineLayout({ name: 'TITLE', master: 'MASTER_SLIDE' });

    // Add title slide
    let slide = prs.addSlide();
    slide.background = { color: theme === 'dark' ? '1a1a1a' : 'ffffff' };
    slide.addText(title, {
      x: 0.5,
      y: 2.5,
      w: 9,
      h: 1.5,
      fontSize: 44,
      bold: true,
      color: theme === 'dark' ? 'ffffff' : '000000',
      align: 'center'
    });

    // Split text into slides (roughly 300 chars per slide)
    const slides = text.match(/(.{1,300})/g) || [text];

    // Add content slides
    slides.forEach((slideContent, index) => {
      slide = prs.addSlide();
      slide.background = { color: theme === 'dark' ? '1a1a1a' : 'ffffff' };
      
      slide.addText(`Slide ${index + 1}`, {
        x: 0.5,
        y: 0.5,
        w: 9,
        h: 0.5,
        fontSize: 24,
        bold: true,
        color: theme === 'dark' ? 'ffffff' : '000000'
      });

      slide.addText(slideContent, {
        x: 0.5,
        y: 1.5,
        w: 9,
        h: 4.5,
        fontSize: 14,
        color: theme === 'dark' ? 'e0e0e0' : '333333',
        align: 'left'
      });
    });

    // Save presentation
    const presentationFileName = `presentation-${Date.now()}.pptx`;
    const presentationPath = path.join(__dirname, '../uploads', presentationFileName);

    prs.writeFile({ fileName: presentationPath });

    res.json({
      success: true,
      message: 'Presentation created successfully',
      fileName: presentationFileName,
      downloadUrl: `/api/presentation/download/${presentationFileName}`,
      slides: slides.length + 1 // +1 for title slide
    });

  } catch (error) {
    console.error('Text to presentation error:', error);
    res.status(500).json({ error: error.message });
  }
};

// Download presentation file
exports.downloadPresentation = (req, res) => {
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
