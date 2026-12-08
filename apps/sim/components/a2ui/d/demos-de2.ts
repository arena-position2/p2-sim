import type { A2uiDemos } from '../shared/types'

export const DEMOS: A2uiDemos = {
  drive_file_list: {
    folder_id: '1BxiMVs0XRA5nFMdKvBdBZjgmUUqptlbs',
    max_results: 10,
    title: 'Q4 Product Launch',
    files: [
      {
        name: 'Launch Readiness Checklist.docx',
        mimeType: 'application/vnd.google-apps.document',
        size: '148 KB',
        modified: '2h ago',
        url: 'https://drive.google.com/file/d/1launch-checklist/view',
      },
      {
        name: 'Revenue Forecast 2026.xlsx',
        mimeType: 'application/vnd.google-apps.spreadsheet',
        size: '1.2 MB',
        modified: 'Yesterday',
        url: 'https://drive.google.com/file/d/1rev-forecast/view',
      },
      {
        name: 'Keynote Deck v4.gslides',
        mimeType: 'application/vnd.google-apps.presentation',
        size: '8.4 MB',
        modified: '3d ago',
        url: 'https://drive.google.com/file/d/1keynote-v4/view',
      },
      {
        name: 'Security Architecture Brief.pdf',
        mimeType: 'application/pdf',
        size: '3.1 MB',
        modified: '5d ago',
        url: 'https://drive.google.com/file/d/1sec-brief/view',
      },
    ],
  },
  drive_folder_contents: {
    folder_id: '1BxiMVs0XRA5nFMdKvBdBZjgmUUqptlbs',
    title: 'Design Systems',
    count: 12,
    items: [
      {
        name: 'Brand Assets',
        type: 'folder',
        modified: '1h ago',
        url: 'https://drive.google.com/drive/folders/1brand',
      },
      {
        name: 'Research Interviews',
        type: 'folder',
        modified: 'Yesterday',
        url: 'https://drive.google.com/drive/folders/1research',
      },
      {
        name: 'Token Specification.docx',
        type: 'doc',
        modified: '3h ago',
        url: 'https://drive.google.com/file/d/1tokens/view',
      },
      {
        name: 'Component Audit.xlsx',
        type: 'sheet',
        modified: '2d ago',
        url: 'https://drive.google.com/file/d/1audit/view',
      },
      {
        name: 'Typography Guidelines.pdf',
        type: 'pdf',
        modified: '4d ago',
        url: 'https://drive.google.com/file/d/1type/view',
      },
      {
        name: 'Q4 Design Review.pptx',
        type: 'slide',
        modified: '5d ago',
        url: 'https://drive.google.com/file/d/1review/view',
      },
    ],
  },
  drive_image: {
    url: 'https://images.unsplash.com/photo-1551288049-bebda4e38f71?auto=format&fit=crop&w=1000&q=80',
    alt: 'Analytics dashboard overview chart',
    caption: 'Quarterly throughput telemetry captured from the production cluster.',
    rounded: true,
  },
  drive_recent_files: {
    title: 'Recent Files',
    count: 8,
    accent: '#4285f4',
    items: [
      {
        name: 'Q4 Budget Model.xlsx',
        type: 'sheet',
        modified: '18m ago',
        owner: 'Maya Lin',
        url: 'https://drive.google.com/file/d/1budget/view',
      },
      {
        name: 'Project Atlas Deck.pptx',
        type: 'slide',
        modified: '2h ago',
        owner: 'Devon Park',
        url: 'https://drive.google.com/file/d/1atlas/view',
      },
      {
        name: 'Incident Postmortem #42.docx',
        type: 'doc',
        modified: '5h ago',
        owner: 'Sam Rivera',
        url: 'https://drive.google.com/file/d/1postmortem/view',
      },
      {
        name: 'SOC2 Audit Evidence.pdf',
        type: 'pdf',
        modified: 'Yesterday',
        owner: 'Priya Nair',
        url: 'https://drive.google.com/file/d/1soc2/view',
      },
      {
        name: 'API Migration Guide.docx',
        type: 'doc',
        modified: '2d ago',
        owner: 'Alex Chen',
        url: 'https://drive.google.com/file/d/1api/view',
      },
    ],
  },
  drive_storage_usage: {
    label: 'Workspace Drive Storage',
    used_gb: 11.4,
    total_gb: 15,
    accent: '#4285f4',
  },
  drop_cap: {
    text: "Typography is the quiet architecture of every long-form reading experience. When an opening initial anchors the top-left corner of a column, the reader's eye immediately finds its rhythm and settles into the cadence of the prose.",
    style: 'ornament',
    lines: 3,
    voice: 'serif',
    accent: '#0e7bb8',
  },
}
