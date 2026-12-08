import { SURVEY_SPACES } from '../../domain/projectSurveyPreview'
import { PreviewNotice } from '../components/PreviewNotice'
import { SurveyInventoryPreview } from '../components/SurveyInventoryPreview'

/** Sección conceptual del tab Levantamientos: el inventario por espacio llegará con el módulo de levantamiento. */
export function SurveyInventoryPreviewSection() {
  return (
    <section aria-labelledby="survey-inventory-title" className="mt-8 flex flex-col gap-4">
      <h2 className="text-lg font-semibold" id="survey-inventory-title">Inventario del levantamiento (vista previa)</h2>
      <PreviewNotice>
        Vista previa conceptual: los espacios, muebles, medidas y acabados son de ejemplo y no se guardan. Las acciones llegarán con el módulo de levantamiento.
      </PreviewNotice>
      <SurveyInventoryPreview spaces={SURVEY_SPACES} />
    </section>
  )
}
