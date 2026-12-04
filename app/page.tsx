'use client'

import { useEffect, useState } from 'react'
import { supabase } from '../lib/supabase'

type Customer = {
  id: number
  customer_id: string
  customer_name: string
  hostess: string | null
}

type Bottle = {
  id: number
  bottle_name: string
  brand: string
  stock_type: string
  stock_value: string
  updated_at: string
}

export default function Home() {

  const [customers, setCustomers] =
    useState<Customer[]>([])

  const [searchText, setSearchText] =
    useState('')

  const [selectedCustomer, setSelectedCustomer] =
    useState<Customer | null>(null)

  const [bottles, setBottles] =
    useState<Bottle[]>([])

    const [allBottles, setAllBottles] =
  useState<any[]>([])

  useEffect(() => {

    loadCustomers()
  
    loadAllBottles()
  
  }, [])

  async function loadCustomers() {

    const { data } = await supabase
      .from('customers')
      .select('*')
      .order('customer_id')

    setCustomers(data || [])
  }
  async function loadAllBottles() {

    const { data } = await supabase
      .from('bottles')
      .select('*')
  
    setAllBottles(data || [])
  
  }

  async function loadBottles(
    customerId: string
  ) {

    const { data } = await supabase
      .from('bottles')
      .select('*')
      .eq('customer_id', customerId)

    setBottles(data || [])
  }

  return (

    <main className="p-4 max-w-4xl mx-auto">

      <h1 className="text-3xl font-bold mb-5">
        キープボトル検索
      </h1>

      <input
        value={searchText}
        onChange={(e) =>
          setSearchText(
            e.target.value
          )
        }
        placeholder="顧客検索"
        className="border p-3 w-full rounded-lg mb-4"
      />

      {customers
       .filter((customer) => {

        const text =
          searchText.toLowerCase()
      
        const customerMatch =
      
          customer.customer_name
            ?.toLowerCase()
            .includes(text)
      
          ||
      
          customer.customer_id
            ?.toLowerCase()
            .includes(text)
      
          ||
      
          (customer.hostess || '')
            .toLowerCase()
            .includes(text)
      
        const bottleMatch =
          allBottles.some(
            (bottle) =>
      
              bottle.customer_id ===
                customer.customer_id
      
              &&
      
              (
      
                bottle.bottle_name
                  ?.toLowerCase()
                  .includes(text)
      
                ||
      
                bottle.brand
                  ?.toLowerCase()
                  .includes(text)
      
              )
      
          )
      
        return (
          customerMatch ||
          bottleMatch
        )
      
      })
        .map((customer) => (

          <div
            key={customer.id}
            className="border rounded-xl p-4 mb-3"
          >

            <div className="font-bold text-lg">
              {customer.customer_name}
            </div>

            <div className="text-sm text-gray-500">
              顧客番号：
              {customer.customer_id}
            </div>

            <div className="text-sm text-gray-500">
              担当：
              {customer.hostess || '未登録'}
            </div>

            <button
              onClick={() => {
                setSelectedCustomer(
                  customer
                )

                loadBottles(
                  customer.customer_id
                )
              }}
              className="bg-blue-600 text-white px-4 py-2 rounded mt-2"
            >
              詳細
            </button>

          </div>

        ))}

      {selectedCustomer && (

        <div className="fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-50">

          <div className="bg-white text-black w-full max-w-md rounded-xl p-5 max-h-[90vh] overflow-y-auto">

            <h2 className="text-xl font-bold mb-3">
              {selectedCustomer.customer_name}
            </h2>

            <p className="mb-2">
              担当ホステス：
              {selectedCustomer.hostess || '未登録'}
            </p>

            <p className="mb-4">
              顧客番号：
              {selectedCustomer.customer_id}
            </p>

            <hr className="my-4" />

            <h3 className="font-bold text-lg mb-3">
              登録ボトル
            </h3>

            {bottles.length === 0 ? (

              <p>
                登録ボトルなし
              </p>

            ) : (

              bottles.map(
                (bottle) => (

                  <div
                    key={bottle.id}
                    className="border rounded p-3 mb-3"
                  >

                    <div className="font-bold">
                      {bottle.bottle_name}
                    </div>

                    <div>
                      銘柄：
                      {bottle.brand}
                    </div>

                    <div>
                      状態：

                      {bottle.stock_type === 'gram'
                        ? `${bottle.stock_value}g`
                        : bottle.stock_type ===
                          'vipShelf'
                        ? '常連棚'
                        : '通常棚'}
                    </div>

                    <div>
                      最終編集日：
                      {bottle.updated_at?.slice(
                        0,
                        10
                      )}
                    </div>

                  </div>

                )
              )

            )}

            <button
              onClick={() =>
                setSelectedCustomer(
                  null
                )
              }
              className="bg-gray-500 text-white px-3 py-2 rounded"
            >
              閉じる
            </button>

          </div>

        </div>

      )}

    </main>

  )
}