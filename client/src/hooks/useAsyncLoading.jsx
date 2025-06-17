import { useLoadingBar } from '../contexts/LoadingBarContext';

export const useAsyncLoading = () => {
  const { start, complete } = useLoadingBar();

  const withLoading = async (asyncOperation) => {
    start();
    try {
      const result = await asyncOperation();
      return result;
    } finally {
      complete();
    }
  };

  return {
    start,
    complete,
    withLoading,
  };
}; 