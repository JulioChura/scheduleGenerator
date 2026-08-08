import ExcelJS from 'exceljs'
import { saveAs } from 'file-saver'
import html2canvas from 'html2canvas'
import jsPDF from 'jspdf'

/**
 * Exporta el horario actual a Excel con formato profesional
 * @param {Array} sessions - Lista de sesiones { day, start, end, courseName, groupName }
 * @param {Array} days - Lista de días de la semana
 * @param {Array} blocks - Lista de bloques { start, end }
 * @param {string} filename - Nombre del archivo
 */
export async function exportToExcel(sessions, days, blocks, filename = 'horario.xlsx') {
  // Crear libro y hoja
  const workbook = new ExcelJS.Workbook()
  workbook.creator = 'Generador de Horarios'
  workbook.created = new Date()
  const worksheet = workbook.addWorksheet('Horario', {
    pageSetup: { orientation: 'landscape', margins: { left: 0.7, right: 0.7, top: 0.7, bottom: 0.7 } }
  })

  // --- 1. Cabecera: "Horario Generado" ---
  worksheet.mergeCells(`A1:${String.fromCharCode(64 + days.length + 1)}1`)
  const titleCell = worksheet.getCell('A1')
  titleCell.value = 'HORARIO GENERADO'
  titleCell.font = { name: 'Arial', size: 18, bold: true, color: { argb: 'FFFFFFFF' } }
  titleCell.alignment = { horizontal: 'center', vertical: 'middle' }
  titleCell.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FF1E3A8A' } } // Azul primario
  worksheet.getRow(1).height = 40

  // --- 2. Fila de encabezados: "Hora" + días ---
  const headerRow = worksheet.getRow(2)
  headerRow.values = ['Hora', ...days]
  headerRow.font = { name: 'Arial', size: 11, bold: true, color: { argb: 'FFFFFFFF' } }
  headerRow.alignment = { horizontal: 'center', vertical: 'middle' }
  headerRow.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FF4B41E1' } } // Secundario
  headerRow.height = 28
  headerRow.border = {
    top: { style: 'thin', color: { argb: 'FFB0B0B0' } },
    left: { style: 'thin', color: { argb: 'FFB0B0B0' } },
    bottom: { style: 'medium', color: { argb: 'FF1E3A8A' } },
    right: { style: 'thin', color: { argb: 'FFB0B0B0' } }
  }

  // --- 3. Filas de bloques horarios ---
  const sessionsByBlock = {}
  blocks.forEach((block, idx) => {
    const key = `${block.start}-${block.end}`
    sessionsByBlock[key] = { block, sessions: [], rowIdx: idx + 3 } // fila real en Excel (empezando en 3)
  })

  // Agrupar sesiones por bloque
  sessions.forEach(s => {
    for (const key in sessionsByBlock) {
      const b = sessionsByBlock[key].block
      const sStart = parseInt(s.start.split(':')[0]) * 60 + parseInt(s.start.split(':')[1])
      const sEnd = parseInt(s.end.split(':')[0]) * 60 + parseInt(s.end.split(':')[1])
      const bStart = parseInt(b.start.split(':')[0]) * 60 + parseInt(b.start.split(':')[1])
      const bEnd = parseInt(b.end.split(':')[0]) * 60 + parseInt(b.end.split(':')[1])
      if (sStart >= bStart && sEnd <= bEnd && s.day === days.find(d => d === s.day)) {
        sessionsByBlock[key].sessions.push(s)
      }
    }
  })

  // Escribir cada bloque en su fila
  let rowIndex = 3
  for (const key in sessionsByBlock) {
    const { block, sessions: sessList, rowIdx } = sessionsByBlock[key]
    const row = worksheet.getRow(rowIdx)
    const timeLabel = `${block.start}–${block.end}`
    row.getCell(1).value = timeLabel
    row.getCell(1).font = { name: 'Arial', size: 10, bold: true, color: { argb: 'FF333333' } }
    row.getCell(1).alignment = { horizontal: 'center', vertical: 'middle' }
    row.getCell(1).fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FFF0F4F8' } }
    row.getCell(1).border = {
      top: { style: 'thin', color: { argb: 'FFC0C0C0' } },
      left: { style: 'thin', color: { argb: 'FFC0C0C0' } },
      bottom: { style: 'thin', color: { argb: 'FFC0C0C0' } },
      right: { style: 'thin', color: { argb: 'FFC0C0C0' } }
    }

    // Para cada día, buscar sesión en ese bloque y día
    days.forEach((day, colIdx) => {
      const cell = row.getCell(colIdx + 2) // +2 porque columna 1 es "Hora"
      const session = sessList.find(s => s.day === day)
      if (session) {
        cell.value = `${session.courseName} (${session.groupName})`
        cell.font = { name: 'Arial', size: 9, bold: true, color: { argb: 'FF1E3A8A' } }
        cell.alignment = { horizontal: 'center', vertical: 'middle', wrapText: true }
        cell.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FFE8F0FE' } }
        cell.border = {
          top: { style: 'thin', color: { argb: 'FFC0C0C0' } },
          left: { style: 'thin', color: { argb: 'FFC0C0C0' } },
          bottom: { style: 'thin', color: { argb: 'FFC0C0C0' } },
          right: { style: 'thin', color: { argb: 'FFC0C0C0' } }
        }
      } else {
        cell.value = ''
        cell.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FFFFFFFF' } }
        cell.border = {
          top: { style: 'thin', color: { argb: 'FFC0C0C0' } },
          left: { style: 'thin', color: { argb: 'FFC0C0C0' } },
          bottom: { style: 'thin', color: { argb: 'FFC0C0C0' } },
          right: { style: 'thin', color: { argb: 'FFC0C0C0' } }
        }
      }
    })

    row.height = 35
    rowIndex++
  }

  // --- 4. Ajustar ancho de columnas ---
  worksheet.getColumn(1).width = 18 // Hora
  for (let i = 0; i < days.length; i++) {
    worksheet.getColumn(i + 2).width = 30 // Días
  }

  // --- 5. Generar el archivo y descargar ---
  const buffer = await workbook.xlsx.writeBuffer()
  const blob = new Blob([buffer], { type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' })
  saveAs(blob, filename)
}

/**
 * Exporta el horario a PDF usando html2canvas + jspdf
 * @param {HTMLElement} element - Elemento DOM del calendario
 * @param {string} filename - Nombre del archivo
 */
export async function exportToPDF(element, filename = 'horario.pdf') {
  if (!element) return
  const canvas = await html2canvas(element, {
    scale: 3, // Mayor calidad
    useCORS: true,
    logging: false,
    backgroundColor: '#ffffff'
  })
  const imgData = canvas.toDataURL('image/png')
  const pdf = new jsPDF('landscape', 'mm', 'a4')
  const pdfWidth = pdf.internal.pageSize.getWidth()
  const pdfHeight = (canvas.height * pdfWidth) / canvas.width
  pdf.addImage(imgData, 'PNG', 0, 0, pdfWidth, pdfHeight)
  pdf.save(filename)
}

/**
 * Exporta el horario a imagen PNG
 * @param {HTMLElement} element - Elemento DOM del calendario
 * @param {string} filename - Nombre del archivo
 */
export async function exportToImage(element, filename = 'horario.png') {
  if (!element) return
  const canvas = await html2canvas(element, {
    scale: 3,
    useCORS: true,
    logging: false,
    backgroundColor: '#ffffff'
  })
  const link = document.createElement('a')
  link.download = filename
  link.href = canvas.toDataURL('image/png')
  link.click()
}