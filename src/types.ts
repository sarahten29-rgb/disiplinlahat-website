/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export interface DisciplineCase {
  id: string;
  studentName: string;
  studentClass: string;
  date: string;
  offenseType: string;
  actionTaken: string;
  createdAt: string;
}

export interface Student {
  name: string;
  class: string;
}

export type FilterType = 'today' | 'weekly' | 'monthly' | 'amaran1' | 'amaran2' | 'amaran3';
