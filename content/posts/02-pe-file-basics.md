---
title: "PE 文件结构：先看懂头，再看节"
description: "用一张图建立 PE 文件的整体印象，理解 DOS 头、NT 头和节表之间的关系。"
date: 2026-12-09
tags: [PE, 文件格式, 基础]
category: "逆向分析"
badge: "AI示例"
---

PE 文件结构看起来很复杂，但第一次学习只需要抓住一条主线：从 DOS 头跳到 NT 头，再从节表找到各个节的数据。

## 三块结构

一个典型的 PE 文件可以简化成三层：

```text
DOS Header
  -> e_lfanew 指向 NT Header
NT Header
  -> FileHeader + OptionalHeader
Section Table
  -> 描述 .text / .data / .rsrc 等节
```

`e_lfanew` 是 DOS 头末尾的一个偏移量，它告诉解析器“真正的 PE 头在哪里”。这也是为什么很多 PE 文件开头仍然是 `MZ`。

## 值得先记住的字段

| 字段 | 作用 |
| --- | --- |
| `Machine` | 目标架构，例如 `0x8664` 表示 x64 |
| `NumberOfSections` | 节的数量 |
| `AddressOfEntryPoint` | 入口点相对基址的偏移 |
| `ImageBase` | 默认加载基址 |
| `SizeOfImage` | 映射到内存后的总大小 |

## 用工具观察

推荐用 PE-bear 打开样本，左侧点开各个结构，右侧会高亮对应的字节。手动对照下面这张关系图，比背表格更容易建立直觉：

```text
DOS Header -> NT Header -> Section Table -> Sections
      \_____________ e_lfanew _____________/
```

## 一个容易混淆的点

文件偏移和虚拟地址不是一回事。节在磁盘上的 `PointerToRawData` 与在内存中的 `VirtualAddress` 通常不同，PE-bear 里可以同时看到两者。第一次遇到时，只要记住“同一个节，两个地址空间，通过节表对应起来”就够了。
