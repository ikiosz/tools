import { CategoryForm } from './_components/category.form';

const NewCategoryPage = () => {
	return (
		<div className="container py-8">
			<h1 className="text-2xl font-bold mb-6">Criar Nova Categoria</h1>
			<CategoryForm />
		</div>
	);
};

export default NewCategoryPage;
