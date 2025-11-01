import { Injectable, ApplicationRef } from '@angular/core';
import { BehaviorSubject, Observable } from 'rxjs';

export interface Translation {
  [key: string]: string;
}

export interface Translations {
  [language: string]: Translation;
}

export type SupportedLanguage = 'en' | 'ar';

@Injectable({
  providedIn: 'root'
})
export class TranslationService {
  private currentLanguageSubject = new BehaviorSubject<SupportedLanguage>('en');
  public currentLanguage$ = this.currentLanguageSubject.asObservable();

  private translations: Translations = {
    en: {
      // Navigation
      'nav.animals': 'Animals',
      'nav.animal-types': 'Animal Types',
      'nav.births': 'Births',
      'nav.farm-management': 'Animal Farm Management',
      'nav.farm-platform': 'Animal Farm Management Platform',
      
      // Animals
      'animals.title': 'Animal Management',
      'animals.subtitle': 'Manage your farm animals',
      'animals.add-new': 'Add New Animal',
      'animals.search-filter': 'Search & Filter Animals',
      'animals.edit-animal': 'Edit Animal',
      'animals.animal-name': 'Animal Name',
      'animals.type': 'Type',
      'animals.age': 'Age',
      'animals.gender': 'Gender',
      'animals.ownership-type': 'Ownership Type',
      'animals.weight': 'Weight',
      'animals.health-status': 'Health Status',
      'animals.barcode': 'Barcode',
      'animals.actions': 'Actions',
      'animals.id': 'ID',
      'animals.female': 'Female',
      'animals.male': 'Male',
      'animals.owned': 'Owned',
      'animals.purchased': 'Purchased',
      'animals.healthy': 'Healthy',
      'animals.not-healthy': 'Not Healthy',
      'animals.sick': 'Sick',
      'animals.injured': 'Injured',
      'animals.add-animal': 'Add Animal',
      'animals.update-animal': 'Update Animal',
      'animals.cancel': 'Cancel',
      'animals.edit': 'Edit',
      'animals.delete': 'Delete',
      'animals.search': 'Search',
      'animals.clear': 'Clear',
      'animals.no-data': 'No animals found. Add your first animal above!',
      'animals.no-search-results': 'No animals found matching your search criteria',
      'animals.required': 'is required',
      'animals.years': 'years',
      'animals.kg': 'kg',
      'animals.all-types': 'All Types',
      'animals.all-ownership': 'All',
      'animals.barcode-placeholder': 'Enter barcode...',
      
      // Births
      'births.title': 'Births',
      'births.subtitle': 'Register new births and automatically create animal records',
      'births.add-new': 'Add New Birth',
      'births.birth-info': 'Birth Information',
      'births.animal-info': 'Animal Information',
      'births.birth-date': 'Birth Date',
      'births.images': 'Images',
      'births.upload-images': 'Upload Images',
      'births.files-selected': 'files selected',
      'births.view-profile': 'View Animal Profile',
      'births.animal-images': 'Animal Images',
        'births.add-birth-record': 'Add Birth Record',
        'births.reset': 'Reset',
        'births.id': 'ID',
        'births.animal-barcode': 'Animal Barcode',
        'births.actions': 'Actions',
        'births.delete': 'Delete',
        'births.no-data': 'No birth records found. Add your first birth record above!',
        'births.select-default-image': 'Click on an image to set it as default (will be processed first)',
        'births.default': 'Default',
        'births.remove-image': 'Remove Image',
      
      // Animal Types
      'animal-types.title': 'Animal Types',
      'animal-types.subtitle': 'Manage animal types and categories',
      'animal-types.add-new': 'Add New Animal Type',
      'animal-types.edit-type': 'Edit Animal Type',
      'animal-types.type-name': 'Type Name',
      'animal-types.add-type': 'Add Type',
      'animal-types.update-type': 'Update Type',
      'animal-types.cancel': 'Cancel',
      'animal-types.edit': 'Edit',
      'animal-types.delete': 'Delete',
      'animal-types.no-data': 'No animal types found. Add your first type above!',
      'animal-types.id': 'ID',
      'animal-types.actions': 'Actions',
      
      // Common
      'common.save': 'Save',
      'common.cancel': 'Cancel',
      'common.edit': 'Edit',
      'common.delete': 'Delete',
      'common.add': 'Add',
      'common.update': 'Update',
      'common.reset': 'Reset',
      'common.search': 'Search',
      'common.clear': 'Clear',
      'common.required': 'Required',
      'common.optional': 'Optional',
      'common.yes': 'Yes',
      'common.no': 'No',
      'common.loading': 'Loading...',
      'common.error': 'Error',
      'common.success': 'Success',
      'common.name-required': 'Name is required',
      'common.type-required': 'Type is required',
      'common.age-required': 'Age is required',
      'common.weight-required': 'Weight is required',
      'common.close': 'Close',
      
        // Images
        'images.zoom': 'Zoom',
        'images.no-images': 'No Images',
        'images.no-images-desc': 'No images available for this animal',
        'images.showing': 'Showing',
        'images.of': 'of',
        'images.images': 'images',
        'images.select-default': 'Select Default Image',
        'images.select-default-desc': 'Choose which image should be displayed as thumbnail in the list',
        'images.current-default': 'Current Default',
        'images.selected': 'Selected',
        'images.none': 'None',
        'images.set-as-default': 'Set as Default',
      
      // Language
      'language.english': 'English',
      'language.arabic': 'العربية',
      'language.select': 'Select Language'
    },
    ar: {
      // Navigation
      'nav.animals': 'الحيوانات',
      'nav.animal-types': 'أنواع الحيوانات',
      'nav.births': 'الولادات',
      'nav.farm-management': 'إدارة مزارع الحيوانات',
      'nav.farm-platform': 'منصة إدارة مزارع الحيوانات',
      
      // Animals
      'animals.title': 'إدارة الحيوانات',
      'animals.subtitle': 'إدارة حيوانات المزرعة',
      'animals.add-new': 'إضافة حيوان جديد',
      'animals.search-filter': 'البحث والفلترة',
      'animals.edit-animal': 'تعديل الحيوان',
      'animals.animal-name': 'اسم الحيوان',
      'animals.type': 'النوع',
      'animals.age': 'العمر',
      'animals.gender': 'الجنس',
      'animals.ownership-type': 'نوع الملكية',
      'animals.weight': 'الوزن',
      'animals.health-status': 'الحالة الصحية',
      'animals.barcode': 'الباركود',
      'animals.actions': 'الإجراءات',
      'animals.id': 'المعرف',
      'animals.female': 'أنثى',
      'animals.male': 'ذكر',
      'animals.owned': 'غنمي',
      'animals.purchased': 'مشري',
      'animals.healthy': 'صحي',
      'animals.not-healthy': 'غير صحي',
      'animals.sick': 'مريض',
      'animals.injured': 'مصاب',
      'animals.add-animal': 'إضافة حيوان',
      'animals.update-animal': 'تحديث الحيوان',
      'animals.cancel': 'إلغاء',
      'animals.edit': 'تعديل',
      'animals.delete': 'حذف',
      'animals.search': 'بحث',
      'animals.clear': 'مسح',
      'animals.no-data': 'لا توجد حيوانات. أضف أول حيوان أعلاه!',
      'animals.no-search-results': 'لا توجد حيوانات تطابق معايير البحث',
      'animals.required': 'مطلوب',
      'animals.years': 'سنوات',
      'animals.kg': 'كيلو',
      'animals.all-types': 'جميع الأنواع',
      'animals.all-ownership': 'الكل',
      'animals.barcode-placeholder': 'أدخل الباركود...',
      
      // Births
      'births.title': 'الولادات',
      'births.subtitle': 'تسجيل الولادات الجديدة وإنشاء سجلات الحيوانات تلقائياً',
      'births.add-new': 'إضافة ولادة جديدة',
      'births.birth-info': 'معلومات الولادة',
      'births.animal-info': 'معلومات الحيوان',
      'births.birth-date': 'تاريخ الولادة',
      'births.images': 'الصور',
      'births.upload-images': 'رفع الصور',
      'births.files-selected': 'ملف محدد',
      'births.view-profile': 'عرض ملف الحيوان',
      'births.animal-images': 'صور الحيوان',
      'births.add-birth-record': 'إضافة سجل الولادة',
      'births.reset': 'إعادة تعيين',
      'births.id': 'المعرف',
      'births.animal-barcode': 'باركود الحيوان',
      'births.actions': 'الإجراءات',
      'births.delete': 'حذف',
      'births.no-data': 'لا توجد سجلات ولادات. أضف أول سجل ولادة أعلاه!',
      'births.select-default-image': 'انقر على صورة لتعيينها كافتراضية (سيتم معالجتها أولاً)',
      'births.default': 'افتراضي',
      'births.remove-image': 'إزالة الصورة',
      
      // Animal Types
      'animal-types.title': 'أنواع الحيوانات',
      'animal-types.subtitle': 'إدارة أنواع وفئات الحيوانات',
      'animal-types.add-new': 'إضافة نوع جديد',
      'animal-types.edit-type': 'تعديل نوع الحيوان',
      'animal-types.type-name': 'اسم النوع',
      'animal-types.add-type': 'إضافة النوع',
      'animal-types.update-type': 'تحديث النوع',
      'animal-types.cancel': 'إلغاء',
      'animal-types.edit': 'تعديل',
      'animal-types.delete': 'حذف',
      'animal-types.no-data': 'لا توجد أنواع حيوانات. أضف أول نوع أعلاه!',
      'animal-types.id': 'المعرف',
      'animal-types.actions': 'الإجراءات',
      
      // Common
      'common.save': 'حفظ',
      'common.cancel': 'إلغاء',
      'common.edit': 'تعديل',
      'common.delete': 'حذف',
      'common.add': 'إضافة',
      'common.update': 'تحديث',
      'common.reset': 'إعادة تعيين',
      'common.search': 'بحث',
      'common.clear': 'مسح',
      'common.required': 'مطلوب',
      'common.optional': 'اختياري',
      'common.yes': 'نعم',
      'common.no': 'لا',
      'common.loading': 'جاري التحميل...',
      'common.error': 'خطأ',
      'common.success': 'نجح',
      'common.name-required': 'الاسم مطلوب',
      'common.type-required': 'النوع مطلوب',
      'common.age-required': 'العمر مطلوب',
      'common.weight-required': 'الوزن مطلوب',
      'common.close': 'إغلاق',
      
      // Images
      'images.zoom': 'تكبير',
      'images.no-images': 'لا توجد صور',
      'images.no-images-desc': 'لا توجد صور متاحة لهذا الحيوان',
      'images.showing': 'عرض',
      'images.of': 'من',
      'images.images': 'صورة',
      'images.select-default': 'اختيار الصورة الافتراضية',
      'images.select-default-desc': 'اختر الصورة التي يجب عرضها كصورة مصغرة في القائمة',
      'images.current-default': 'الافتراضية الحالية',
      'images.selected': 'محدد',
      'images.none': 'لا يوجد',
      'images.set-as-default': 'تعيين كافتراضي',
      
      // Language
      'language.english': 'English',
      'language.arabic': 'العربية',
      'language.select': 'اختر اللغة'
    }
  };

  public get currentLang(): SupportedLanguage {
    return this.currentLanguageSubject.value;
  }

  public get isRTL(): boolean {
    return this.currentLanguageSubject.value === 'ar';
  }

  constructor(private appRef: ApplicationRef) {
    // Load saved language from localStorage
    const savedLang = localStorage.getItem('preferred-language') as SupportedLanguage;
    if (savedLang && this.isValidLanguage(savedLang)) {
      this.currentLanguageSubject.next(savedLang);
    }
  }

  private isValidLanguage(lang: string): lang is SupportedLanguage {
    return ['en', 'ar'].includes(lang);
  }

  public getSupportedLanguages(): { code: SupportedLanguage; name: string }[] {
    return [
      { code: 'en', name: 'English' },
      { code: 'ar', name: 'العربية' }
    ];
  }

  public setLanguage(language: SupportedLanguage): void {
    console.log('Translation service: Setting language to:', language);
    
    // Update the language
    this.currentLanguageSubject.next(language);
    localStorage.setItem('preferred-language', language);
    
    // Update document direction and language
    document.documentElement.lang = language;
    document.documentElement.dir = language === 'ar' ? 'rtl' : 'ltr';
    
    console.log('Translation service: Document updated - lang:', document.documentElement.lang, 'dir:', document.documentElement.dir);
    
    // Force change detection multiple times to ensure all components update
    setTimeout(() => {
      this.appRef.tick();
      console.log('Translation service: Change detection triggered');
    }, 0);
    
    setTimeout(() => {
      this.appRef.tick();
      console.log('Translation service: Second change detection triggered');
    }, 10);
  }

  public translate(key: string, params?: Record<string, string>): string {
    const currentLang = this.currentLanguageSubject.value;
    const translation = this.translations[currentLang]?.[key] || key;
    
    if (params) {
      return Object.keys(params).reduce((result, param) => {
        return result.replace(`{{${param}}}`, params[param]);
      }, translation);
    }
    
    return translation;
  }

  public getCurrentLanguage(): SupportedLanguage {
    return this.currentLanguageSubject.value;
  }
}
