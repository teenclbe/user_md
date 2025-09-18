import { ref } from 'vue'

export function useToast() {
  const message = ref('')
  const type = ref<'success' | 'error'>('success')
  
  const show = (text: string, toastType: 'success' | 'error' = 'success') => {
    message.value = text
    type.value = toastType
    
    setTimeout(() => {
      message.value = ''
    }, 3000)
  }
  
  const hide = () => {
    message.value = ''
  }
  
  return {
    message,
    type,
    show,
    hide
  }
}