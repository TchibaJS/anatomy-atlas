// A tiny image-only PDF writer. Canvas renders the text, so accented labels
// remain intact without loading a PDF font or a network library.
export function imagePagesPdf(jpegPages, pixelWidth, pixelHeight){
  const encoder=new TextEncoder(),chunks=[];
  const objectCount=2+jpegPages.length*3;
  const offsets=new Array(objectCount+1).fill(0);
  let size=0;
  function write(value){const bytes=typeof value==='string'?encoder.encode(value):value;chunks.push(bytes);size+=bytes.length;}
  function object(number,body){offsets[number]=size;write(`${number} 0 obj\n`);body();write('\nendobj\n');}
  write('%PDF-1.4\n%INNOVA\n');
  object(1,()=>write('<< /Type /Catalog /Pages 2 0 R >>'));
  const pageNumbers=jpegPages.map((_,index)=>3+index*3);
  object(2,()=>write(`<< /Type /Pages /Count ${pageNumbers.length} /Kids [${pageNumbers.map(number=>`${number} 0 R`).join(' ')}] >>`));
  jpegPages.forEach((jpeg,index)=>{
    const page=3+index*3,image=page+1,content=page+2;
    object(page,()=>write(`<< /Type /Page /Parent 2 0 R /MediaBox [0 0 288 432] /Resources << /XObject << /Im0 ${image} 0 R >> >> /Contents ${content} 0 R >>`));
    object(image,()=>{
      write(`<< /Type /XObject /Subtype /Image /Width ${pixelWidth} /Height ${pixelHeight} /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode /Length ${jpeg.length} >>\nstream\n`);
      write(jpeg);write('\nendstream');
    });
    const commands='q\n288 0 0 432 0 0 cm\n/Im0 Do\nQ\n';
    object(content,()=>write(`<< /Length ${encoder.encode(commands).length} >>\nstream\n${commands}endstream`));
  });
  const xref=size;
  write(`xref\n0 ${objectCount+1}\n0000000000 65535 f \n`);
  for(let number=1;number<=objectCount;number++)write(`${String(offsets[number]).padStart(10,'0')} 00000 n \n`);
  write(`trailer\n<< /Size ${objectCount+1} /Root 1 0 R >>\nstartxref\n${xref}\n%%EOF\n`);
  return new Blob(chunks,{type:'application/pdf'});
}
