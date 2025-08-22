'use client'

import { useState, useEffect } from 'react'

interface Tag {
  id: string
  name: string
  color: string
}

interface TagSelectorProps {
  familyId: string
  selectedTagIds: string[]
  onTagsChange: (tagIds: string[]) => void
}

export function TagSelector({ familyId, selectedTagIds, onTagsChange }: TagSelectorProps) {
  const [tags, setTags] = useState<Tag[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [showCreateForm, setShowCreateForm] = useState(false)
  const [newTagName, setNewTagName] = useState('')
  const [newTagColor, setNewTagColor] = useState('#3B82F6')

  useEffect(() => {
    fetchTags()
  }, [familyId])

  const fetchTags = async () => {
    try {
      setLoading(true)
      setError(null)
      
      const response = await fetch(`/api/families/${familyId}/tags`)
      if (response.ok) {
        const data = await response.json()
        setTags(data)
      } else {
        console.error('Failed to fetch tags:', response.status)
        setError('Failed to fetch tags. You can still create the expense without tags.')
      }
    } catch (err) {
      console.error('Error fetching tags:', err)
      setError('Failed to fetch tags. You can still create the expense without tags.')
    } finally {
      setLoading(false)
    }
  }

  const handleTagToggle = (tagId: string) => {
    const newSelectedTags = selectedTagIds.includes(tagId)
      ? selectedTagIds.filter(id => id !== tagId)
      : [...selectedTagIds, tagId]
    
    onTagsChange(newSelectedTags)
  }

  const handleCreateTag = async () => {
    if (!newTagName.trim()) return

    try {
      const response = await fetch(`/api/families/${familyId}/tags`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          name: newTagName.trim(),
          color: newTagColor,
        }),
      })

      if (response.ok) {
        const newTag = await response.json()
        setTags([...tags, newTag])
        setNewTagName('')
        setNewTagColor('#3B82F6')
        setShowCreateForm(false)
      } else {
        const errorData = await response.json()
        setError(errorData.error || 'Failed to create tag')
      }
    } catch (err) {
      setError('Failed to create tag')
    }
  }

  const colorOptions = [
    '#EF4444', '#F59E0B', '#10B981', '#3B82F6', 
    '#8B5CF6', '#EC4899', '#06B6D4', '#84CC16',
    '#6B7280', '#F97316', '#22C55E', '#6366F1'
  ]

  if (loading) {
    return (
      <div className="space-y-3">
        <h4 className="text-sm font-medium text-gray-900">Tags</h4>
        <div className="animate-pulse">
          <div className="h-8 bg-gray-200 rounded w-24 mb-2"></div>
          <div className="h-8 bg-gray-200 rounded w-32"></div>
        </div>
      </div>
    )
  }

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between">
        <h4 className="text-sm font-medium text-gray-900">Tags</h4>
        <button
          onClick={() => setShowCreateForm(!showCreateForm)}
          className="text-sm text-blue-600 hover:text-blue-800"
        >
          {showCreateForm ? 'Cancel' : 'Add Tag'}
        </button>
      </div>

      {error && (
        <div className="bg-yellow-50 border border-yellow-200 rounded-md p-3">
          <p className="text-sm text-yellow-800">{error}</p>
        </div>
      )}

      {showCreateForm && (
        <div className="border border-gray-200 rounded-lg p-4 space-y-3">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Tag Name
            </label>
            <input
              type="text"
              value={newTagName}
              onChange={(e) => setNewTagName(e.target.value)}
              className="input-field text-sm"
              placeholder="Enter tag name"
              maxLength={50}
            />
          </div>
          
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Color
            </label>
            <div className="flex flex-wrap gap-2">
              {colorOptions.map((color) => (
                <button
                  key={color}
                  onClick={() => setNewTagColor(color)}
                  className={`w-8 h-8 rounded-full border-2 ${
                    newTagColor === color ? 'border-gray-900' : 'border-gray-300'
                  }`}
                  style={{ backgroundColor: color }}
                  title={color}
                />
              ))}
            </div>
          </div>

          <div className="flex space-x-2">
            <button
              onClick={handleCreateTag}
              disabled={!newTagName.trim()}
              className="btn-primary text-sm disabled:opacity-50"
            >
              Create Tag
            </button>
            <button
              onClick={() => {
                setShowCreateForm(false)
                setNewTagName('')
                setNewTagColor('#3B82F6')
              }}
              className="btn-secondary text-sm"
            >
              Cancel
            </button>
          </div>
        </div>
      )}

      {tags.length > 0 ? (
        <div className="flex flex-wrap gap-2">
          {tags.map((tag) => (
            <button
              key={tag.id}
              onClick={() => handleTagToggle(tag.id)}
              className={`px-3 py-1 rounded-full text-xs font-medium transition-colors ${
                selectedTagIds.includes(tag.id)
                  ? 'text-white'
                  : 'text-gray-700 bg-gray-100 hover:bg-gray-200'
              }`}
              style={{
                backgroundColor: selectedTagIds.includes(tag.id) ? tag.color : undefined,
                border: selectedTagIds.includes(tag.id) ? `1px solid ${tag.color}` : '1px solid #E5E7EB'
              }}
            >
              {tag.name}
            </button>
          ))}
        </div>
      ) : (
        <p className="text-sm text-gray-500">No tags available. Create your first tag!</p>
      )}
    </div>
  )
}
