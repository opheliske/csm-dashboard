import { useRef, useState } from 'react'
import { Settings as SettingsIcon, Upload, X } from 'lucide-react'
import { useCsmProfile } from '../hooks/useCsmProfile'
import { useAppToast } from '../components/layout/Layout'
import { Input } from '../components/ui/input'

const MAX_PHOTO_SIZE = 500 * 1024 // 500 KB
const ACCEPTED_PHOTO_TYPES = ['image/png', 'image/jpeg', 'image/webp']

export default function Settings() {
  const { profile, initials, updateProfile } = useCsmProfile()
  const { addToast } = useAppToast()
  const fileInputRef = useRef<HTMLInputElement>(null)
  const [error, setError] = useState<string | null>(null)
  const [fullName, setFullName] = useState(profile.fullName)
  const [email, setEmail] = useState(profile.email ?? '')

  function handleFile(e: React.ChangeEvent<HTMLInputElement>) {
    setError(null)
    const file = e.target.files?.[0]
    if (!file) return
    if (!ACCEPTED_PHOTO_TYPES.includes(file.type)) {
      setError('Format non supporté (PNG, JPG, WebP)')
      return
    }
    if (file.size > MAX_PHOTO_SIZE) {
      setError(`Fichier trop lourd (max ${Math.round(MAX_PHOTO_SIZE / 1024)} KB)`)
      return
    }
    const reader = new FileReader()
    reader.onload = () => {
      updateProfile({ photo: String(reader.result) })
      addToast('Photo mise à jour')
    }
    reader.onerror = () => setError('Erreur de lecture du fichier')
    reader.readAsDataURL(file)
  }

  function handleRemovePhoto() {
    updateProfile({ photo: undefined })
    addToast('Photo retirée', 'info')
  }

  function handleSaveProfile(e: React.FormEvent) {
    e.preventDefault()
    updateProfile({
      fullName: fullName.trim() || profile.fullName,
      email: email.trim() || undefined,
    })
    addToast('Profil mis à jour')
  }

  return (
    <div className="animate-fade-in max-w-[800px]">
      {/* Header */}
      <div className="mb-6">
        <h1 className="font-display font-semibold text-[26px] tracking-[-0.01em] text-[#1A2433] flex items-center gap-2">
          <SettingsIcon className="h-6 w-6 text-[#1A2433]" />
          Paramètres
        </h1>
        <p className="text-[12.5px] text-ink-muted mt-0.5">
          Personnalisez votre profil CSM (nom, photo, email).
        </p>
      </div>

      {/* Profil — photo + nom + email */}
      <section className="bg-white border border-teale-border rounded-teale p-6 mb-6">
        <h2 className="font-display font-semibold text-base text-[#1A2433] mb-4">
          Mon profil
        </h2>

        {/* Photo */}
        <div className="flex items-center gap-4 mb-6">
          <div className="w-20 h-20 rounded-full overflow-hidden border border-teale-border flex-shrink-0 bg-cream grid place-items-center">
            {profile.photo ? (
              <img
                src={profile.photo}
                alt={profile.fullName}
                className="w-full h-full object-cover"
              />
            ) : (
              <div
                className="w-full h-full grid place-items-center font-display font-semibold text-[26px] text-white"
                style={{ background: 'var(--teale-gradient)' }}
              >
                {initials}
              </div>
            )}
          </div>
          <div className="flex-1">
            <input
              ref={fileInputRef}
              type="file"
              accept={ACCEPTED_PHOTO_TYPES.join(',')}
              onChange={handleFile}
              className="hidden"
            />
            <div className="flex gap-2 flex-wrap">
              <button
                type="button"
                className="teale-btn"
                onClick={() => fileInputRef.current?.click()}
              >
                <Upload className="h-3.5 w-3.5" />
                {profile.photo ? 'Remplacer la photo' : 'Importer une photo'}
              </button>
              {profile.photo && (
                <button
                  type="button"
                  className="teale-btn"
                  onClick={handleRemovePhoto}
                  style={{ color: 'var(--status-risk)', borderColor: 'var(--status-risk)' }}
                >
                  <X className="h-3.5 w-3.5" />
                  Retirer
                </button>
              )}
            </div>
            <p className="text-[11px] text-ink-muted mt-1.5">
              PNG, JPG ou WebP — max 500 KB. Sinon vos initiales s'affichent sur fond gradient.
            </p>
            {error && (
              <p className="text-[11px] text-status-risk font-medium mt-1">{error}</p>
            )}
          </div>
        </div>

        {/* Nom & email */}
        <form onSubmit={handleSaveProfile} className="space-y-4">
          <div>
            <label className="text-xs font-bold text-ink-soft uppercase tracking-wide">
              Nom complet *
            </label>
            <Input
              className="mt-1 rounded-full"
              required
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
            />
            <p className="text-[11px] text-ink-muted mt-1">
              Affiché dans la sidebar et dans les commentaires que vous laissez.
            </p>
          </div>
          <div>
            <label className="text-xs font-bold text-ink-soft uppercase tracking-wide">
              Email
            </label>
            <Input
              className="mt-1 rounded-full"
              type="email"
              placeholder="vous@teale.fr"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
            />
          </div>
          <div className="flex justify-end">
            <button type="submit" className="teale-btn teale-btn-primary">
              Enregistrer le profil
            </button>
          </div>
        </form>
      </section>
    </div>
  )
}
