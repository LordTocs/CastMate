<template>
	<span class="outer-span" contenteditable="false"
		>BLAH:
		<!-- <span class="edit-span" contenteditable="true">INNER</span> -->
	</span>
</template>

<script setup lang="ts"></script>

<style scoped>
.outer-span {
	background-color: blue;
	margin-left: 0.5rem;
	margin-right: 0.5rem;
}

.edit-span {
	display: inline-block;
	background-color: green;
	min-width: 5rem;
	user-select: none;
}
</style>
