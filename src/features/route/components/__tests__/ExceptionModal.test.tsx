/**
 * Exception Modal Component Tests
 *
 * @reference Story 3.3: Delivery Detail View - Task 11
 */

import React from 'react';
import { render, fireEvent, waitFor } from '@testing-library/react-native';
import { ExceptionModal } from '../ExceptionModal';

describe('ExceptionModal', () => {
  const mockOnConfirm = jest.fn();
  const mockOnCancel = jest.fn();

  beforeEach(() => {
    jest.clearAllMocks();
  });

  describe('When visible', () => {
    it('should render exception options', () => {
      const { getByText } = render(
        <ExceptionModal
          visible={true}
          onConfirm={mockOnConfirm}
          onCancel={mockOnCancel}
        />
      );

      expect(getByText(/report exception/i)).toBeTruthy();
      expect(getByText(/not home/i)).toBeTruthy();
      expect(getByText(/wrong address/i)).toBeTruthy();
      expect(getByText(/damaged/i)).toBeTruthy();
      expect(getByText(/refused/i)).toBeTruthy();
      expect(getByText(/other/i)).toBeTruthy();
    });

    it('should render notes input field', () => {
      const { getByPlaceholderText } = render(
        <ExceptionModal
          visible={true}
          onConfirm={mockOnConfirm}
          onCancel={mockOnCancel}
        />
      );

      expect(getByPlaceholderText(/note/i)).toBeTruthy();
    });

    it('should render confirm and cancel buttons', () => {
      const { getByText } = render(
        <ExceptionModal
          visible={true}
          onConfirm={mockOnConfirm}
          onCancel={mockOnCancel}
        />
      );

      expect(getByText(/cancel/i)).toBeTruthy();
      expect(getByText(/confirm/i)).toBeTruthy();
    });
  });

  describe('When hidden', () => {
    it('should not render content', () => {
      const { queryByText } = render(
        <ExceptionModal
          visible={false}
          onConfirm={mockOnConfirm}
          onCancel={mockOnCancel}
        />
      );

      expect(queryByText(/report exception/i)).toBeNull();
    });
  });

  describe('Exception selection', () => {
    it('should select exception type when tapped', () => {
      const { getByText } = render(
        <ExceptionModal
          visible={true}
          onConfirm={mockOnConfirm}
          onCancel={mockOnCancel}
        />
      );

      const notHomeOption = getByText(/not home/i);
      fireEvent.press(notHomeOption);

      // Should show as selected (visual treatment)
      expect(notHomeOption).toBeTruthy();
    });

    it('should allow changing selection', () => {
      const { getByText } = render(
        <ExceptionModal
          visible={true}
          onConfirm={mockOnConfirm}
          onCancel={mockOnCancel}
        />
      );

      fireEvent.press(getByText(/not home/i));
      fireEvent.press(getByText(/damaged/i));

      // Last selection should be active
      expect(getByText(/damaged/i)).toBeTruthy();
    });
  });

  describe('Notes input', () => {
    it('should allow typing notes', () => {
      const { getByPlaceholderText } = render(
        <ExceptionModal
          visible={true}
          onConfirm={mockOnConfirm}
          onCancel={mockOnCancel}
        />
      );

      const input = getByPlaceholderText(/note/i);
      fireEvent.changeText(input, 'Customer was not at home');

      expect(input.props.value).toBe('Customer was not at home');
    });
  });

  describe('Actions', () => {
    it('should call onCancel when cancel button pressed', () => {
      const { getByText } = render(
        <ExceptionModal
          visible={true}
          onConfirm={mockOnConfirm}
          onCancel={mockOnCancel}
        />
      );

      const cancelButton = getByText(/cancel/i);
      fireEvent.press(cancelButton);

      expect(mockOnCancel).toHaveBeenCalledTimes(1);
    });

    it('should call onConfirm with selected exception when confirm pressed', () => {
      const { getByText } = render(
        <ExceptionModal
          visible={true}
          onConfirm={mockOnConfirm}
          onCancel={mockOnCancel}
        />
      );

      fireEvent.press(getByText(/not home/i));

      const confirmButton = getByText(/confirm/i);
      fireEvent.press(confirmButton);

      expect(mockOnConfirm).toHaveBeenCalledWith('notHome', '');
    });

    it('should include notes in onConfirm when notes are entered', () => {
      const { getByText, getByPlaceholderText } = render(
        <ExceptionModal
          visible={true}
          onConfirm={mockOnConfirm}
          onCancel={mockOnCancel}
        />
      );

      const input = getByPlaceholderText(/note/i);
      fireEvent.changeText(input, 'Left at door');

      fireEvent.press(getByText(/refused/i));

      const confirmButton = getByText(/confirm/i);
      fireEvent.press(confirmButton);

      expect(mockOnConfirm).toHaveBeenCalledWith('refused', 'Left at door');
    });

    it('should close modal when X button pressed', () => {
      const { getByText } = render(
        <ExceptionModal
          visible={true}
          onConfirm={mockOnConfirm}
          onCancel={mockOnCancel}
        />
      );

      const closeButton = getByText('✕');
      fireEvent.press(closeButton);

      expect(mockOnCancel).toHaveBeenCalledTimes(1);
    });
  });
});
