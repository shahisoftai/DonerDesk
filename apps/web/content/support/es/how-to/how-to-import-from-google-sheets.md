# Cómo importar datos de indicadores desde Google Sheets

Si llevas los datos de indicadores en Google Sheets, puedes importarlos a un período de reporte en lugar de volver a teclearlos.

## Antes de empezar

- La **cuenta de Google de tu espacio de trabajo está conectada** (consulta [Cómo conectar Google Drive](/support/how-to/connect-google-drive)).
- Los indicadores ya existen en DonorDesk con códigos como OUT-1.
- El período de reporte existe.
- La hoja está **compartida con la cuenta de Google conectada**.
- La hoja tiene una **fila de encabezado** con una columna de **código del indicador** y otra de **logro del período**. Columnas opcionales: acumulado, comentarios, fuente de datos.

Necesitas permiso para introducir datos de indicadores (administrador, gerente de proyecto u oficial de M&E).

## Pasos

1. Ve a **Projects → proyecto → Reports** y abre el período de reporte.
2. Haz clic en **Enter data** (o **Review data**) junto a **Indicator values** para abrir la página **Report inputs**.
3. Haz clic en **Import from Google Sheets**.
4. Pega la URL de la hoja (`https://docs.google.com/spreadsheets/d/...`) y léela.
5. Los valores se aplican a la cuadrícula ("Spreadsheet applied to the grid"). **Revisa los valores**, corrige lo que haga falta y pulsa **Save all**.

No se guarda nada hasta que pulsas Save all.

## Si falla la importación

- **"Could not read the spreadsheet"** – comparte la hoja con la cuenta de Google conectada y comprueba la URL.
- **Las filas no aparecen** – comprueba que exista la fila de encabezado y que los códigos de los indicadores coincidan exactamente con los códigos de DonorDesk.

También puedes importar desde Excel: para indicadores usa **Import indicators from Excel** en **Plan → Results framework**, y para valores de períodos usa **Import Excel** en la página **Report inputs** del informe (pestaña **Indicators**), o **Import / export** del Data Center. Consulta [Importación y exportación de datos](/support/advanced-features/data-import-export).
