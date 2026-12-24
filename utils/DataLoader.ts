import BaseDataLoader from 'dataloader'

type ClearFunction<K> = (key: K) => void

export default class DataLoader<K, V, C = K> extends BaseDataLoader<K, V, C> {
	constructor(
		batchLoadFn: BaseDataLoader.BatchLoadFn<K, V>,
		clearFn: ClearFunction<K>,
		options?: BaseDataLoader.Options<K, V, C>
	) {
		super(batchLoadFn, options)
		this.clearFn = clearFn
	}

	private clearFn: ClearFunction<K>

	clear(key: K): this {
		super.clear(key)
		this.clearFn(key)
		return this
	}
}
