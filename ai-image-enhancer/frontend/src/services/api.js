const API_BASE_URL = import.meta.env.VITE_API_BASE_URL

export function getApiBaseUrl() {
  return API_BASE_URL
}

export async function checkHealth() {
  if (!API_BASE_URL) {
    throw new Error('VITE_API_BASE_URL is not configured')
  }

  const response = await fetch(`${API_BASE_URL}/api/health`)

  if (!response.ok) {
    throw new Error(`Health check failed with status ${response.status}`)
  }

  return response.json()
}

export async function enhanceImage(file, scaleFactor = 4) {
  if (!API_BASE_URL) {
    throw new Error('VITE_API_BASE_URL is not configured')
  }

  const formData = new FormData()
  formData.append('file', file)
  formData.append('scale_factor', String(scaleFactor))

  let response
  try {
    response = await fetch(`${API_BASE_URL}/api/enhance`, {
      method: 'POST',
      body: formData,
    })
  } catch {
    throw new Error(
      'Unable to reach the backend. Start it with: python -m uvicorn app.main:app --host 127.0.0.1 --port 8001 --reload (from the backend folder).',
    )
  }

  if (!response.ok) {
    let detail = `Enhancement failed with status ${response.status}`
    try {
      const errorBody = await response.json()
      if (errorBody.detail) {
        detail = errorBody.detail
      }
    } catch {
      // Keep the default error message when the body is not JSON.
    }
    throw new Error(detail)
  }

  const blob = await response.blob()
  return blob
}

export async function removeWatermark(imageBlob, maskBlob, radius = 5) {
  if (!API_BASE_URL) {
    throw new Error('VITE_API_BASE_URL is not configured')
  }

  const formData = new FormData()
  formData.append('file', imageBlob, 'image.png')
  formData.append('mask', maskBlob, 'mask.png')
  formData.append('radius', String(radius))

  let response
  try {
    response = await fetch(`${API_BASE_URL}/api/remove-watermark`, {
      method: 'POST',
      body: formData,
    })
  } catch {
    throw new Error(
      'Unable to reach the backend. Start it with: python -m uvicorn app.main:app --host 127.0.0.1 --port 8001 --reload (from the backend folder).',
    )
  }

  if (!response.ok) {
    let detail = `Watermark removal failed with status ${response.status}`
    try {
      const errorBody = await response.json()
      if (errorBody.detail) {
        detail = errorBody.detail
      }
    } catch {
      // Keep the default error message when the body is not JSON.
    }
    throw new Error(detail)
  }

  return response.blob()
}

export async function lockPdfFile(file, password) {
  if (!API_BASE_URL) {
    throw new Error('VITE_API_BASE_URL is not configured')
  }
  const formData = new FormData()
  formData.append('file', file)
  formData.append('password', password)
  const response = await fetch(`${API_BASE_URL}/api/pdf/lock`, {
    method: 'POST',
    body: formData,
  })
  if (!response.ok) {
    let detail = `PDF lock failed with status ${response.status}`
    try {
      const body = await response.json()
      if (body.detail) detail = body.detail
    } catch {
      // keep default
    }
    throw new Error(detail)
  }
  return response.blob()
}

export async function unlockPdfFile(file, password) {
  if (!API_BASE_URL) {
    throw new Error('VITE_API_BASE_URL is not configured')
  }
  const formData = new FormData()
  formData.append('file', file)
  formData.append('password', password)
  const response = await fetch(`${API_BASE_URL}/api/pdf/unlock`, {
    method: 'POST',
    body: formData,
  })
  if (!response.ok) {
    let detail = `PDF unlock failed with status ${response.status}`
    try {
      const body = await response.json()
      if (body.detail) detail = body.detail
    } catch {
      // keep default
    }
    throw new Error(detail)
  }
  return response.blob()
}
